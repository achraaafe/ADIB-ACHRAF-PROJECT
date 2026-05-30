const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../database');
const { Parser } = require('json2csv');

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

// Check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role.toLowerCase() !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Get all pending requests
router.get('/requests', authenticateToken, requireAdmin, (req, res) => {
  try {
    const requests = db.requests.filter(r => r.status === 'pending');
    const rows = requests.map(r => ({
      ...r,
      username: db.users.find(u => u.id === r.user_id)?.username || 'Unknown'
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching requests' });
  }
});

// Get all requests (including history)
router.get('/requests/all', authenticateToken, requireAdmin, (req, res) => {
  try {
    const requests = db.requests.getAll();
    const rows = requests.map(r => ({
      ...r,
      username: db.users.find(u => u.id === r.user_id)?.username || 'Unknown'
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching requests' });
  }
});

// Approve request
router.post('/requests/:id/approve', authenticateToken, requireAdmin, (req, res) => {
  const { duration } = req.body;
  const io = req.app.get('io');
  const requestId = parseInt(req.params.id);

  // Calculate expiration time
  const expiresAt = new Date(Date.now() + duration * 60 * 1000).toISOString();

  try {
    // Get request details
    const request = db.requests.find(r => r.id === requestId);
    if (!request) {
      return res.status(500).json({ message: 'Error fetching request' });
    }

    // Update request status
    db.requests.update(requestId, { status: 'approved', expires_at: expiresAt });

    // Create active session
    const session = db.sessions.insert({
      user_id: request.user_id,
      request_id: requestId,
      website_url: request.website_url,
      expires_at: expiresAt
    });
    console.log('Session created:', session);

    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'request_approved',
      details: { request_id: requestId, target_user_id: request.user_id, website_url: request.website_url, duration },
      created_at: new Date().toISOString()
    });

    // Notify user
    io.to(`user-${request.user_id}`).emit('request-approved', {
      requestId,
      website_url: request.website_url,
      expires_at: expiresAt,
      duration
    });

    res.json({ message: 'Request approved', expires_at: expiresAt });
  } catch (err) {
    return res.status(500).json({ message: 'Error approving request' });
  }
});

// Reject request
router.post('/requests/:id/reject', authenticateToken, requireAdmin, (req, res) => {
  const io = req.app.get('io');
  const requestId = parseInt(req.params.id);

  try {
    // Get request details
    const request = db.requests.find(r => r.id === requestId);
    if (!request) {
      return res.status(500).json({ message: 'Error fetching request' });
    }

    // Update request status
    db.requests.update(requestId, { status: 'rejected' });

    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'request_rejected',
      details: { request_id: requestId, target_user_id: request.user_id, website_url: request.website_url },
      created_at: new Date().toISOString()
    });

    // Notify user
    io.to(`user-${request.user_id}`).emit('request-rejected', {
      requestId,
      website_url: request.website_url
    });

    res.json({ message: 'Request rejected' });
  } catch (err) {
    return res.status(500).json({ message: 'Error rejecting request' });
  }
});

// Get active sessions
router.get('/sessions', authenticateToken, requireAdmin, (req, res) => {
  try {
    const now = new Date().toISOString();
    const sessions = db.sessions.filter(s => s.expires_at > now);
    const rows = sessions.map(s => ({
      ...s,
      username: db.users.find(u => u.id === s.user_id)?.username || 'Unknown'
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching sessions' });
  }
});

// Get statistics
router.get('/statistics', authenticateToken, requireAdmin, (req, res) => {
  try {
    const requests = db.requests.getAll();
    const users = db.users.getAll();
    const sessions = db.sessions.getAll();
    const now = new Date().toISOString();

    const stats = {
      totalUsers: users.length,
      totalRequests: requests.length,
      pendingRequests: requests.filter(r => r.status === 'pending').length,
      approvedRequests: requests.filter(r => r.status === 'approved').length,
      rejectedRequests: requests.filter(r => r.status === 'rejected').length,
      activeSessions: sessions.filter(s => s.expires_at > now).length,
      approvalRate: requests.length > 0 
        ? ((requests.filter(r => r.status === 'approved').length / requests.length) * 100).toFixed(1) 
        : 0,
      // Top websites
      topWebsites: requests.reduce((acc, r) => {
        acc[r.website_url] = (acc[r.website_url] || 0) + 1;
        return acc;
      }, {}),
      // Requests per day (last 7 days)
      requestsPerDay: {},
      // Average duration
      avgDuration: requests.length > 0 
        ? Math.round(requests.reduce((sum, r) => sum + (r.duration || 0), 0) / requests.length) 
        : 0
    };

    // Calculate requests per day for last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      stats.requestsPerDay[dateStr] = requests.filter(r => 
        r.created_at && r.created_at.startsWith(dateStr)
      ).length;
    }

    res.json(stats);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching statistics' });
  }
});

// Export requests to CSV
router.get('/export/requests', authenticateToken, requireAdmin, (req, res) => {
  try {
    const requests = db.requests.getAll();
    const rows = requests.map(r => ({
      ...r,
      username: db.users.find(u => u.id === r.user_id)?.username || 'Unknown'
    }));

    const parser = new Parser();
    const csv = parser.parse(rows);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=requests.csv');
    res.send(csv);
  } catch (err) {
    return res.status(500).json({ message: 'Error exporting requests' });
  }
});

// Export sessions to CSV
router.get('/export/sessions', authenticateToken, requireAdmin, (req, res) => {
  try {
    const sessions = db.sessions.getAll();
    const rows = sessions.map(s => ({
      ...s,
      username: db.users.find(u => u.id === s.user_id)?.username || 'Unknown'
    }));

    const parser = new Parser();
    const csv = parser.parse(rows);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=sessions.csv');
    res.send(csv);
  } catch (err) {
    return res.status(500).json({ message: 'Error exporting sessions' });
  }
});

// Get activity logs
router.get('/activity-logs', authenticateToken, requireAdmin, (req, res) => {
  try {
    const logs = db.activityLogs.getAll();
    const rows = logs.map(log => ({
      ...log,
      username: db.users.find(u => u.id === log.user_id)?.username || 'Unknown'
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching activity logs' });
  }
});

// Get all users
router.get('/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    const users = db.users.getAll();
    res.json(users);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching users' });
  }
});

// Create new user
router.post('/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { username, email, password, role, full_name } = req.body;
    
    if (!username || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // Check if username or email already exists
    const existingUser = db.users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'Username or email already exists' });
    }
    
    const bcrypt = require('bcrypt');
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    const newUser = db.users.insert({
      username,
      email,
      password: hashedPassword,
      role: role.toUpperCase(),
      full_name: full_name || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    res.json({ message: 'User created successfully', user: { id: newUser.id, username, email, role } });
  } catch (err) {
    return res.status(500).json({ message: 'Error creating user' });
  }
});

// Update user
router.put('/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { username, email, role, full_name } = req.body;
    
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if username or email already exists for another user
    const existingUser = db.users.find(u => (u.username === username || u.email === email) && u.id !== userId);
    if (existingUser) {
      return res.status(400).json({ message: 'Username or email already exists' });
    }
    
    const updates = {};
    if (username) updates.username = username;
    if (email) updates.email = email;
    if (role) updates.role = role.toUpperCase();
    if (full_name !== undefined) updates.full_name = full_name;
    updates.updated_at = new Date().toISOString();
    
    db.users.update(userId, updates);
    
    res.json({ message: 'User updated successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Error updating user' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prevent deleting the current admin
    if (req.user.id === userId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    
    db.users.delete(userId);
    
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Error deleting user' });
  }
});

module.exports = router;
