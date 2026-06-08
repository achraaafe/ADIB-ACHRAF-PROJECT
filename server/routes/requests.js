const express = require('express');
const router = express.Router();
const db = require('../database');
const jwt = require('jsonwebtoken');
const { sendAccessRequestEmail } = require('../emailService');

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Create access request
router.post('/', authenticateToken, (req, res) => {
  const { website_url, reason, duration } = req.body;

  console.log('=== Create request called ===');
  console.log('Request body:', { website_url, reason, duration });
  console.log('User ID:', req.user.id);

  if (!website_url || !reason || !duration) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const request = db.requests.insert({
      user_id: req.user.id,
      website_url,
      reason,
      duration,
      status: 'pending',
      created_at: new Date().toISOString()
    });

    console.log('Request created:', { id: request.id, duration: request.duration });

    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'request_created',
      details: { website_url, duration },
      created_at: new Date().toISOString()
    });

    const io = req.app.get('io');
    io.emit('request-created', {
      requestId: request.id,
      username: req.user.username,
      website_url,
      reason
    });

    // Send email notification to admin
    sendAccessRequestEmail({
      username: req.user.username,
      website_url,
      reason,
      duration,
      created_at: request.created_at
    });

    res.status(201).json({
      id: request.id,
      user_id: req.user.id,
      website_url,
      reason,
      duration,
      status: 'pending',
      created_at: request.created_at
    });
  } catch (err) {
    return res.status(500).json({ message: 'Error creating request' });
  }
});

// Get user's requests
router.get('/', authenticateToken, (req, res) => {
  try {
    const requests = db.requests.filter(r => r.user_id === req.user.id);
    const rows = requests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching requests' });
  }
});

// Get user's requests (alias for /)
router.get('/my', authenticateToken, (req, res) => {
  try {
    const requests = db.requests.filter(r => r.user_id === req.user.id);
    const rows = requests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching requests' });
  }
});

// Get pending requests (admin and teacher only)
router.get('/pending', authenticateToken, (req, res) => {
  const userRole = req.user.role.toLowerCase();
  if (userRole !== 'admin' && userRole !== 'teacher') {
    return res.status(403).json({ message: 'Admin or teacher access required' });
  }
  
  try {
    const requests = db.requests.filter(r => r.status === 'pending');
    const rows = requests.map(r => ({
      ...r,
      username: db.users.find(u => u.id === r.user_id)?.username || 'Unknown'
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching pending requests' });
  }
});

// Get all requests (admin only, including history)
router.get('/all', authenticateToken, (req, res) => {
  if (req.user.role.toLowerCase() !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  try {
    const requests = db.requests.getAll();
    const rows = requests.map(r => ({
      ...r,
      username: db.users.find(u => u.id === r.user_id)?.username || 'Unknown'
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching all requests' });
  }
});

// Add comment to request
router.post('/:id/comment', authenticateToken, (req, res) => {
  const { comment } = req.body;
  const requestId = parseInt(req.params.id);

  if (!comment) {
    return res.status(400).json({ message: 'Comment is required' });
  }

  try {
    const request = db.requests.find(r => r.id === requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Only user who created the request or admin can comment
    if (request.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Add comment to request
    const comments = request.comments || [];
    comments.push({
      user_id: req.user.id,
      username: req.user.username,
      comment,
      created_at: new Date().toISOString()
    });

    db.requests.update(requestId, { comments });
    res.json({ message: 'Comment added', comments });
  } catch (err) {
    return res.status(500).json({ message: 'Error adding comment' });
  }
});

// Get user's active sessions
router.get('/sessions', authenticateToken, (req, res) => {
  try {
    const now = new Date().toISOString();
    const allSessions = db.sessions.getAll();
    console.log('All sessions:', allSessions);
    console.log('User ID:', req.user.id);
    const sessions = db.sessions.filter(s => s.user_id === req.user.id && s.expires_at > now);
    console.log('Filtered sessions:', sessions);
    const rows = sessions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    console.error('Error fetching sessions:', err);
    return res.status(500).json({ message: 'Error fetching sessions' });
  }
});

// Get user's active sessions (alias for /sessions)
router.get('/sessions/my', authenticateToken, (req, res) => {
  try {
    const now = new Date().toISOString();
    const sessions = db.sessions.filter(s => s.user_id === req.user.id && s.expires_at > now);
    const rows = sessions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    console.error('Error fetching my sessions:', err);
    return res.status(500).json({ message: 'Error fetching my sessions' });
  }
});

// Redirect to approved website
router.get('/redirect/:sessionId', authenticateToken, (req, res) => {
  try {
    const sessionId = parseInt(req.params.sessionId);
    const now = new Date().toISOString();

    // Allow admins to access any session, users only their own
    const isAdmin = req.user.role.toLowerCase() === 'admin';
    const session = db.sessions.find(s => s.id === sessionId && s.expires_at > now);

    if (!session) {
      return res.status(404).json({ message: 'Session not found or expired' });
    }

    // Check permissions: admin can access any session, users only their own
    if (!isAdmin && session.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Return the URL for client-side opening
    res.json({ url: session.website_url });
  } catch (err) {
    return res.status(500).json({ message: 'Error redirecting' });
  }
});

module.exports = router;
