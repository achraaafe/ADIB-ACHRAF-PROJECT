const express = require('express');
const router = express.Router();
const db = require('../database');
const jwt = require('jsonwebtoken');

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

// Get all announcements
router.get('/', authenticateToken, (req, res) => {
  try {
    const allAnnouncements = db.announcements.getAll();
    const sortedAnnouncements = allAnnouncements.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
    
    // Mark which announcements have been read by the user
    const announcementsWithReadStatus = sortedAnnouncements.map(ann => {
      const userRead = ann.read_by?.includes(req.user.id) || false;
      return { ...ann, read: userRead };
    });
    
    res.json(announcementsWithReadStatus);
  } catch (err) {
    console.error('Error fetching announcements:', err);
    res.status(500).json({ message: 'Error fetching announcements' });
  }
});

// Get a single announcement
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const announcementId = parseInt(req.params.id);
    const announcement = db.announcements.find(a => a.id === announcementId);
    
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    
    // Mark as read
    const readBy = announcement.read_by || [];
    if (!readBy.includes(req.user.id)) {
      readBy.push(req.user.id);
      db.announcements.update(announcementId, { read_by: readBy });
    }
    
    const userRead = readBy.includes(req.user.id);
    res.json({ ...announcement, read: userRead });
  } catch (err) {
    console.error('Error fetching announcement:', err);
    res.status(500).json({ message: 'Error fetching announcement' });
  }
});

// Create announcement (admin only)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { title, content, priority, target_audience } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }
  
  try {
    const announcement = db.announcements.insert({
      title,
      content,
      priority: priority || 'normal',
      target_audience: target_audience || 'all',
      created_by: req.user.id,
      created_by_name: req.user.username,
      read_by: [],
      created_at: new Date().toISOString()
    });
    
    // Emit socket event for real-time delivery
    const io = req.app.get('io');
    io.emit('new-announcement', {
      announcementId: announcement.id,
      title,
      content,
      priority: announcement.priority,
      targetAudience: announcement.target_audience,
      createdBy: req.user.username,
      createdAt: announcement.created_at
    });
    
    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'announcement_created',
      details: { title, priority: announcement.priority },
      created_at: new Date().toISOString()
    });
    
    res.status(201).json(announcement);
  } catch (err) {
    console.error('Error creating announcement:', err);
    res.status(500).json({ message: 'Error creating announcement' });
  }
});

// Update announcement (admin only)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const announcementId = parseInt(req.params.id);
  const { title, content, priority, target_audience } = req.body;
  
  try {
    const announcement = db.announcements.find(a => a.id === announcementId);
    
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (priority !== undefined) updates.priority = priority;
    if (target_audience !== undefined) updates.target_audience = target_audience;
    
    const updatedAnnouncement = db.announcements.update(announcementId, updates);
    
    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'announcement_updated',
      details: { announcementId },
      created_at: new Date().toISOString()
    });
    
    res.json(updatedAnnouncement);
  } catch (err) {
    console.error('Error updating announcement:', err);
    res.status(500).json({ message: 'Error updating announcement' });
  }
});

// Delete announcement (admin only)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const announcementId = parseInt(req.params.id);
    const announcement = db.announcements.find(a => a.id === announcementId);
    
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    
    db.announcements.delete(announcementId);
    
    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'announcement_deleted',
      details: { announcementId, title: announcement.title },
      created_at: new Date().toISOString()
    });
    
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    console.error('Error deleting announcement:', err);
    res.status(500).json({ message: 'Error deleting announcement' });
  }
});

module.exports = router;
