/**
 * Access Request Routes
 * Enterprise access request management
 */

import { Router } from 'express';
import { emitToAdmins, emitToUser, emitToTeachers } from '../websocket/socket';
const router = Router();

// In-memory storage for development (in production, use database)
let requests: any[] = [];
let sessions: any[] = [];
let requestIdCounter = 1;
let sessionIdCounter = 1;

// Get all requests (admin only)
router.get('/', (_req, res) => {
  try {
    console.log('📋 Fetching all requests:', requests);
    return res.status(200).json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new request
router.post('/', (req, res) => {
  try {
    console.log('📨 Creating new request:', req.body);
    const { website_url, reason, duration, username } = req.body;

    if (!website_url || !reason || !duration) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ message: 'Website URL, reason, and duration are required' });
    }

    const newRequest = {
      id: requestIdCounter++,
      website_url,
      reason,
      duration: parseInt(duration),
      username: username || 'user',
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    requests.push(newRequest);
    console.log('✅ Request created successfully:', newRequest);

    // Emit WebSocket notification to admins and teachers
    try {
      console.log('📤 Emitting to admins and teachers...');
      emitToAdmins('request-created', newRequest);
      emitToTeachers('request-created', newRequest);
      emitToAdmins('notification', {
        type: 'info',
        message: `New access request for ${website_url}`,
        data: newRequest
      });
      emitToTeachers('notification', {
        type: 'info',
        message: `New access request for ${website_url}`,
        data: newRequest
      });
      console.log('✅ Events emitted successfully');
    } catch (error) {
      console.log('❌ WebSocket not available for notification:', error);
    }

    return res.status(201).json(newRequest);
  } catch (error) {
    console.error('❌ Error creating request:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Get my requests
router.get('/my', (req, res) => {
  try {
    const username = req.query.username || 'user';
    const myRequests = requests.filter(r => r.username === username);
    return res.status(200).json(myRequests);
  } catch (error) {
    console.error('Error fetching my requests:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Get active sessions
router.get('/sessions/my', (req, res) => {
  try {
    const username = req.query.username || 'user';
    const mySessions = sessions.filter(s => s.username === username && s.status === 'active');
    return res.status(200).json(mySessions);
  } catch (error) {
    console.error('Error fetching active sessions:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all active sessions (admin)
router.get('/sessions', (_req, res) => {
  try {
    const activeSessions = sessions.filter(s => s.status === 'active');
    return res.status(200).json(activeSessions);
  } catch (error) {
    console.error('Error fetching active sessions:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Get request by ID
router.get('/:id', (req, res) => {
  try {
    const request = requests.find(r => r.id === parseInt(req.params.id));
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    return res.status(200).json(request);
  } catch (error) {
    console.error('Error fetching request:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Approve request
router.post('/:id/approve', (req, res) => {
  try {
    console.log('✅ Approving request:', req.params.id, req.body);
    const request = requests.find(r => r.id === parseInt(req.params.id));
    if (!request) {
      console.log('❌ Request not found');
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = 'approved';
    request.updated_at = new Date().toISOString();

    // Create active session
    const expiresAt = new Date(Date.now() + request.duration * 60 * 1000);
    const session = {
      id: sessionIdCounter++,
      request_id: request.id,
      website_url: request.website_url,
      username: request.username,
      status: 'active',
      created_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString()
    };

    sessions.push(session);
    console.log('✅ Session created:', session);

    // Emit WebSocket notification
    try {
      console.log('📤 Emitting approval notifications...');
      emitToUser(request.username, 'request-approved', { request, session });
      emitToUser(request.username, 'notification', {
        type: 'success',
        message: `Request for ${request.website_url} approved`,
        data: { request, session }
      });
      emitToAdmins('request-approved', { request, session });
      emitToTeachers('request-approved', { request, session });
      console.log('✅ Approval notifications emitted');
    } catch (error) {
      console.log('❌ WebSocket not available for notification:', error);
    }

    return res.status(200).json({ message: 'Request approved', request, session });
  } catch (error) {
    console.error('❌ Error approving request:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Reject request
router.post('/:id/reject', (req, res) => {
  try {
    console.log('❌ Rejecting request:', req.params.id, req.body);
    const request = requests.find(r => r.id === parseInt(req.params.id));
    if (!request) {
      console.log('❌ Request not found');
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = 'rejected';
    request.updated_at = new Date().toISOString();
    console.log('✅ Request rejected:', request);

    // Emit WebSocket notification
    try {
      console.log('📤 Emitting rejection notifications...');
      emitToUser(request.username, 'request-rejected', request);
      emitToUser(request.username, 'notification', {
        type: 'error',
        message: `Request for ${request.website_url} rejected`,
        data: request
      });
      emitToAdmins('request-rejected', request);
      emitToTeachers('request-rejected', request);
      console.log('✅ Rejection notifications emitted');
    } catch (error) {
      console.log('❌ WebSocket not available for notification:', error);
    }

    return res.status(200).json({ message: 'Request rejected', request });
  } catch (error) {
    console.error('❌ Error rejecting request:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
