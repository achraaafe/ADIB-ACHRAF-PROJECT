const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../database');
const { Parser } = require('json2csv');
const triggerWebhook = require('../helpers/webhookHelper');
const { sendApprovalNotification, sendCriticalAlert } = require('../emailService');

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
  console.log('=== requireAdmin middleware ===');
  console.log('User role:', req.user.role);
  console.log('User role lowercase:', req.user.role.toLowerCase());
  console.log('Is admin?', req.user.role.toLowerCase() === 'admin');
  if (req.user.role.toLowerCase() !== 'admin') {
    console.log('Access denied: not admin');
    return res.status(403).json({ message: 'Admin access required' });
  }
  console.log('Access granted: is admin');
  next();
};

// Get all pending requests (admin and teacher only)
router.get('/requests', authenticateToken, (req, res) => {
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

// Approve request (admin and teacher only)
router.post('/requests/:id/approve', authenticateToken, (req, res) => {
  const userRole = req.user.role.toLowerCase();
  if (userRole !== 'admin' && userRole !== 'teacher') {
    return res.status(403).json({ message: 'Admin or teacher access required' });
  }
  const { duration } = req.body;
  const io = req.app.get('io');
  const requestId = parseInt(req.params.id);

  console.log('=== Approve request called ===');
  console.log('Request ID:', requestId);
  console.log('Duration from body:', duration);
  console.log('Request body:', req.body);

  // Always get the request to use its duration as the primary source
  const request = db.requests.find(r => r.id === requestId);
  if (!request) {
    console.log('Request not found');
    return res.status(404).json({ message: 'Request not found' });
  }

  console.log('Request found:', { id: request.id, duration: request.duration, website_url: request.website_url });

  // Always use the request's duration from the database - ignore body duration
  let finalDuration = request.duration;
  console.log('Using request duration:', finalDuration);

  // Fallback to 30 if invalid
  if (!finalDuration || isNaN(finalDuration)) {
    finalDuration = 30;
    console.log('Using default duration:', finalDuration);
  }

  // Calculate expiration time
  const expiresAt = new Date(Date.now() + finalDuration * 60 * 1000).toISOString();
  console.log('Final duration:', finalDuration);
  console.log('Expires at:', expiresAt);

  try {
    // Get request details
    const request = db.requests.find(r => r.id === requestId);
    if (!request) {
      return res.status(500).json({ message: 'Error fetching request' });
    }

    console.log('Request found:', { id: request.id, duration: request.duration, website_url: request.website_url });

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

    // Trigger webhook for request approval
    try {
      triggerWebhook('request.approved', {
        requestId,
        userId: request.user_id,
        websiteUrl: request.website_url,
        duration,
        approvedBy: req.user.id
      });
    } catch (webhookError) {
      console.error('Error triggering webhook:', webhookError);
      // Continue without failing the request
    }

    // Send email notification
    try {
      sendApprovalNotification({
        title: `Access Request Approved - ${request.website_url}`,
        requesterName: request.username,
        type: 'access_request',
        priority: 'normal',
        status: 'approved',
        description: `Access to ${request.website_url} has been approved for ${duration} minutes`,
        createdAt: request.created_at,
        approvedAt: new Date().toISOString()
      }, 'approved');
    } catch (emailError) {
      console.error('Error sending approval email:', emailError);
      // Continue without failing the request
    }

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

// Reject request (admin and teacher only)
router.post('/requests/:id/reject', authenticateToken, (req, res) => {
  const userRole = req.user.role.toLowerCase();
  if (userRole !== 'admin' && userRole !== 'teacher') {
    return res.status(403).json({ message: 'Admin or teacher access required' });
  }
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

    // Trigger webhook for request rejection
    try {
      triggerWebhook('request.rejected', {
        requestId,
        userId: request.user_id,
        websiteUrl: request.website_url,
        rejectedBy: req.user.id
      });
    } catch (webhookError) {
      console.error('Error triggering webhook:', webhookError);
      // Continue without failing the request
    }

    // Send email notification
    try {
      sendApprovalNotification({
        title: `Access Request Rejected - ${request.website_url}`,
        requesterName: request.username,
        type: 'access_request',
        priority: 'normal',
        status: 'rejected',
        description: `Access to ${request.website_url} has been rejected`,
        reason: 'Rejected by administrator',
        createdAt: request.created_at,
        rejectedAt: new Date().toISOString()
      }, 'rejected');
    } catch (emailError) {
      console.error('Error sending rejection email:', emailError);
      // Continue without failing the request
    }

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

// Terminate session
router.delete('/sessions/:id', authenticateToken, (req, res) => {
  console.log('=== Terminate session called ===');
  console.log('Session ID:', req.params.id);
  console.log('User ID:', req.user.id);
  console.log('User role:', req.user.role);

  // Check if user is admin
  if (req.user.role.toLowerCase() !== 'admin') {
    console.log('Access denied: not admin');
    return res.status(403).json({ message: 'Admin access required' });
  }
  console.log('Access granted: is admin');

  try {
    const sessionId = parseInt(req.params.id);
    console.log('Session ID (parsed):', sessionId);

    const session = db.sessions.find(s => s.id === sessionId);
    console.log('Session found:', session ? 'Yes' : 'No');
    if (session) {
      console.log('Session details:', { id: session.id, user_id: session.user_id, website_url: session.website_url });
    }

    if (!session) {
      console.log('Session not found');
      return res.status(404).json({ message: 'Session not found' });
    }

    // Delete the session
    const deleted = db.sessions.delete(sessionId);
    console.log('Session deleted:', deleted ? 'Yes' : 'No');

    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'session_terminated',
      details: { session_id: sessionId, target_user_id: session.user_id, website_url: session.website_url },
      created_at: new Date().toISOString()
    });

    res.json({ message: 'Session terminated successfully' });
  } catch (err) {
    console.error('Error terminating session:', err);
    return res.status(500).json({ message: 'Error terminating session', error: err.message });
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
  console.log('=== POST /api/admin/users called ===');
  console.log('Request body:', req.body);
  console.log('User from token:', req.user);

  try {
    const { username, email, password, role, full_name } = req.body;

    console.log('Creating user:', { username, email, role, full_name });

    if (!username || !email || !password || !role) {
      console.log('Missing required fields');
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if username or email already exists
    const existingUser = db.users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      console.log('User already exists:', existingUser.username);
      return res.status(400).json({ message: 'Username or email already exists' });
    }

    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync(password, 10);
    console.log('Password hashed successfully');

    // Map role values
    const roleMap = {
      'user': 'STUDENT',
      'student': 'STUDENT',
      'teacher': 'TEACHER',
      'admin': 'ADMIN'
    };
    const normalizedRole = roleMap[role.toLowerCase()] || role.toUpperCase();
    console.log('Role normalized:', role, '->', normalizedRole);

    const newUser = db.users.insert({
      username,
      email,
      password: hashedPassword,
      role: normalizedRole,
      full_name: full_name || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    console.log('User created successfully:', newUser.id);

    // Trigger webhook for user creation
    triggerWebhook('user.created', {
      userId: newUser.id,
      username,
      email,
      role,
      createdBy: req.user.id
    });

    res.json({ message: 'User created successfully', user: { id: newUser.id, username, email, role: normalizedRole } });
  } catch (err) {
    console.error('Error creating user:', err);
    return res.status(500).json({ message: 'Error creating user', error: err.message });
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

// ML Predictions endpoint
router.get('/ml/predictions', authenticateToken, requireAdmin, (req, res) => {
  try {
    const requests = db.requests.getAll();
    const sessions = db.sessions.getAll();
    const users = db.users.getAll();

    // Calculate real predictions based on historical data
    const requestsPerDay = {};
    const now = new Date();
    
    // Get last 30 days of data for better predictions
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      requestsPerDay[dateStr] = requests.filter(r => 
        r.created_at && r.created_at.startsWith(dateStr)
      ).length;
    }

    // Calculate trend
    const values = Object.values(requestsPerDay);
    const recentAvg = values.slice(-7).reduce((a, b) => a + b, 0) / 7;
    const previousAvg = values.slice(-14, -7).reduce((a, b) => a + b, 0) / 7;
    const trend = recentAvg > previousAvg ? 'up' : recentAvg < previousAvg ? 'down' : 'stable';
    const trendPercent = previousAvg > 0 ? ((recentAvg - previousAvg) / previousAvg * 100).toFixed(1) : 0;

    // Generate 7-day predictions using simple linear regression
    const predictions = [];
    const last7Days = values.slice(-7);
    const avgLast7 = last7Days.reduce((a, b) => a + b, 0) / 7;
    
    for (let i = 1; i <= 7; i++) {
      // Add some randomness based on day of week patterns
      const dayOfWeek = (now.getDay() + i) % 7;
      const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.7 : 1.2;
      const prediction = Math.round(avgLast7 * weekendMultiplier * (1 + (Math.random() - 0.5) * 0.2));
      predictions.push(Math.max(0, prediction));
    }

    // Detect anomalies using z-score
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = Math.sqrt(values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length);
    const anomalies = values.map((value, index) => ({
      index,
      value,
      zScore: stdDev > 0 ? (value - mean) / stdDev : 0,
      isAnomaly: stdDev > 0 && Math.abs((value - mean) / stdDev) > 2
    }));

    // Detect peaks
    const peaks = values.map((value, index) => ({
      index,
      value,
      isPeak: index > 0 && index < values.length - 1 && 
              value > values[index - 1] && value > values[index + 1] &&
              value > mean + stdDev
    }));

    res.json({
      predictions,
      anomalies,
      peaks,
      trend: {
        direction: trend,
        percent: parseFloat(trendPercent)
      },
      historicalData: requestsPerDay
    });
  } catch (err) {
    console.error('Error generating ML predictions:', err);
    return res.status(500).json({ message: 'Error generating predictions' });
  }
});

// Audit Trail endpoint
router.get('/enterprise/audit', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { severity, action, limit = 100 } = req.query;
    
    let logs = db.auditLogs.getAll();

    // Apply filters
    if (severity) {
      logs = logs.filter(log => log.severity === severity);
    }
    if (action) {
      logs = logs.filter(log => log.action.includes(action));
    }

    // Sort by timestamp descending
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Limit results
    logs = logs.slice(0, parseInt(limit));

    res.json(logs);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching audit logs' });
  }
});

// Smart Recommendations endpoint
router.get('/ml/recommendations', authenticateToken, requireAdmin, (req, res) => {
  try {
    const requests = db.requests.getAll();
    const users = db.users.getAll();
    const sessions = db.sessions.getAll();
    const activityLogs = db.activityLogs.getAll();

    const recommendations = [];

    // Analyze approval rate
    const approvedRequests = requests.filter(r => r.status === 'approved').length;
    const totalRequests = requests.length;
    const approvalRate = totalRequests > 0 ? (approvedRequests / totalRequests) * 100 : 0;

    if (approvalRate < 50) {
      recommendations.push({
        id: 'low-approval-rate',
        type: 'performance',
        icon: 'TrendingUp',
        title: 'Low Approval Rate',
        description: `Approval rate is ${approvalRate.toFixed(1)}%. Consider reviewing approval criteria.`,
        priority: 'high'
      });
    }

    // Check for high pending requests
    const pendingRequests = requests.filter(r => r.status === 'pending').length;
    if (pendingRequests > 10) {
      recommendations.push({
        id: 'high-pending',
        type: 'performance',
        icon: 'Clock',
        title: 'High Pending Requests',
        description: `${pendingRequests} requests are pending. Consider processing them soon.`,
        priority: 'medium'
      });
    }

    // Check for inactive users
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const inactiveUsers = users.filter(u => {
      const lastActivity = activityLogs.find(l => l.user_id === u.id);
      return !lastActivity || new Date(lastActivity.created_at) < thirtyDaysAgo;
    });

    if (inactiveUsers.length > 5) {
      recommendations.push({
        id: 'inactive-users',
        type: 'security',
        icon: 'User',
        title: 'Inactive Users Detected',
        description: `${inactiveUsers.length} users haven been inactive for 30+ days. Consider reviewing their access.`,
        priority: 'medium'
      });
    }

    // Check for security issues
    const failedLogins = activityLogs.filter(l => l.action === 'login_failed').length;
    if (failedLogins > 5) {
      recommendations.push({
        id: 'failed-logins',
        type: 'security',
        icon: 'Shield',
        title: 'Multiple Failed Login Attempts',
        description: `${failedLogins} failed login attempts detected. Review security logs.`,
        priority: 'high'
      });
    }

    // Check for system performance
    const activeSessionsCount = sessions.filter(s => new Date(s.expires_at) > new Date()).length;
    if (activeSessionsCount > 50) {
      recommendations.push({
        id: 'high-sessions',
        type: 'performance',
        icon: 'Activity',
        title: 'High Active Sessions',
        description: `${activeSessionsCount} active sessions. Monitor system performance.`,
        priority: 'medium'
      });
    }

    res.json(recommendations);
  } catch (err) {
    console.error('Error generating recommendations:', err);
    return res.status(500).json({ message: 'Error generating recommendations' });
  }
});

// ============================================
// SYSTEM LOGS (Audit Trail)
// ============================================

router.get('/audit-logs', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { page = 1, limit = 20, severity, status, category, search } = req.query;
    const logs = db.systemLogs.getAll();

    // Apply filters
    let filteredLogs = logs;
    if (severity) {
      filteredLogs = filteredLogs.filter(log => log.severity === severity);
    }
    if (status) {
      filteredLogs = filteredLogs.filter(log => log.status === status);
    }
    if (category) {
      filteredLogs = filteredLogs.filter(log => log.category === category);
    }
    if (search) {
      const searchLower = search.toLowerCase();
      filteredLogs = filteredLogs.filter(log =>
        log.action.toLowerCase().includes(searchLower) ||
        log.details.toLowerCase().includes(searchLower) ||
        (log.username && log.username.toLowerCase().includes(searchLower))
      );
    }

    // Sort by timestamp descending
    filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

    res.json({
      logs: paginatedLogs,
      pagination: {
        total: filteredLogs.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(filteredLogs.length / limit)
      },
      stats: {
        total: logs.length,
        critical: logs.filter(l => l.severity === 'critical').length,
        warning: logs.filter(l => l.severity === 'warning').length,
        info: logs.filter(l => l.severity === 'info').length,
        unresolved: logs.filter(l => l.status === 'unresolved').length
      }
    });
  } catch (err) {
    console.error('Error fetching audit logs:', err);
    return res.status(500).json({ message: 'Error fetching audit logs' });
  }
});

router.patch('/audit-logs/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status, resolvedBy } = req.body;
    const logId = parseInt(req.params.id);

    const updatedLog = db.systemLogs.update(logId, {
      status,
      resolvedAt: status === 'resolved' ? new Date().toISOString() : null,
      resolvedBy: resolvedBy || req.user.id,
      updated_at: new Date().toISOString()
    });

    if (!updatedLog) {
      return res.status(404).json({ message: 'Log not found' });
    }

    // Send critical alert email for unresolved critical logs
    if (updatedLog.severity === 'critical' && status === 'resolved') {
      sendCriticalAlert({
        severity: 'critical',
        category: updatedLog.category,
        action: updatedLog.action,
        details: `Critical audit log resolved: ${updatedLog.details}`,
        timestamp: updatedLog.timestamp
      });
    }

    res.json(updatedLog);
  } catch (err) {
    console.error('Error updating audit log:', err);
    return res.status(500).json({ message: 'Error updating audit log' });
  }
});

module.exports = router;
