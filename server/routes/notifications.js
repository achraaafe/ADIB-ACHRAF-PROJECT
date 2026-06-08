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

// Get user's notification preferences
router.get('/preferences', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const preferences = db.notificationPreferences.find(p => p.user_id === userId);
    
    if (!preferences) {
      // Return default preferences
      const defaultPreferences = {
        user_id: userId,
        email_notifications: true,
        in_app_notifications: true,
        request_updates: true,
        approval_notifications: true,
        rejection_notifications: true,
        session_expiry_notifications: true,
        announcement_notifications: true,
        message_notifications: true
      };
      return res.json(defaultPreferences);
    }
    
    res.json(preferences);
  } catch (err) {
    console.error('Error fetching notification preferences:', err);
    res.status(500).json({ message: 'Error fetching notification preferences' });
  }
});

// Update user's notification preferences
router.put('/preferences', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const {
      email_notifications,
      in_app_notifications,
      request_updates,
      approval_notifications,
      rejection_notifications,
      session_expiry_notifications,
      announcement_notifications,
      message_notifications
    } = req.body;
    
    const existingPreferences = db.notificationPreferences.find(p => p.user_id === userId);
    
    const preferencesData = {
      user_id: userId,
      email_notifications: email_notifications !== undefined ? email_notifications : true,
      in_app_notifications: in_app_notifications !== undefined ? in_app_notifications : true,
      request_updates: request_updates !== undefined ? request_updates : true,
      approval_notifications: approval_notifications !== undefined ? approval_notifications : true,
      rejection_notifications: rejection_notifications !== undefined ? rejection_notifications : true,
      session_expiry_notifications: session_expiry_notifications !== undefined ? session_expiry_notifications : true,
      announcement_notifications: announcement_notifications !== undefined ? announcement_notifications : true,
      message_notifications: message_notifications !== undefined ? message_notifications : true,
      updated_at: new Date().toISOString()
    };
    
    let updatedPreferences;
    if (existingPreferences) {
      updatedPreferences = db.notificationPreferences.update(existingPreferences.id, preferencesData);
    } else {
      updatedPreferences = db.notificationPreferences.insert({
        ...preferencesData,
        created_at: new Date().toISOString()
      });
    }
    
    // Log activity
    db.activityLogs.insert({
      user_id: userId,
      action: 'notification_preferences_updated',
      details: preferencesData,
      created_at: new Date().toISOString()
    });
    
    res.json(updatedPreferences);
  } catch (err) {
    console.error('Error updating notification preferences:', err);
    res.status(500).json({ message: 'Error updating notification preferences' });
  }
});

// Get unread notification count
router.get('/unread-count', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    
    // Count unread messages
    const unreadMessages = db.messages.filter(m => m.receiver_id === userId && !m.read).length;
    
    // Count unread announcements
    const allAnnouncements = db.announcements.getAll();
    const unreadAnnouncements = allAnnouncements.filter(a => 
      !(a.read_by?.includes(userId))
    ).length;
    
    res.json({
      unread_messages: unreadMessages,
      unread_announcements: unreadAnnouncements,
      total_unread: unreadMessages + unreadAnnouncements
    });
  } catch (err) {
    console.error('Error fetching unread count:', err);
    res.status(500).json({ message: 'Error fetching unread count' });
  }
});

module.exports = router;
