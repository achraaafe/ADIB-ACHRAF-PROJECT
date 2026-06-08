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

// Get all conversations for current user
router.get('/conversations', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const allMessages = db.messages.getAll();
    
    // Get unique conversation partners
    const conversations = {};
    allMessages.forEach(msg => {
      if (msg.sender_id === userId || msg.receiver_id === userId) {
        const partnerId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
        const partner = db.users.find(u => u.id === partnerId);
        
        if (!conversations[partnerId]) {
          conversations[partnerId] = {
            partnerId,
            partnerName: partner?.username || 'Unknown',
            partnerEmail: partner?.email || '',
            lastMessage: msg.content,
            lastMessageTime: msg.created_at,
            unreadCount: 0
          };
        }
        
        // Count unread messages
        if (msg.receiver_id === userId && !msg.read) {
          conversations[partnerId].unreadCount++;
        }
        
        // Update last message if newer
        if (new Date(msg.created_at) > new Date(conversations[partnerId].lastMessageTime)) {
          conversations[partnerId].lastMessage = msg.content;
          conversations[partnerId].lastMessageTime = msg.created_at;
        }
      }
    });
    
    const sortedConversations = Object.values(conversations).sort(
      (a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
    );
    
    res.json(sortedConversations);
  } catch (err) {
    console.error('Error fetching conversations:', err);
    res.status(500).json({ message: 'Error fetching conversations' });
  }
});

// Get messages with a specific user
router.get('/:userId', authenticateToken, (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = parseInt(req.params.userId);
    
    const allMessages = db.messages.getAll();
    const conversationMessages = allMessages.filter(
      msg => 
        (msg.sender_id === currentUserId && msg.receiver_id === otherUserId) ||
        (msg.sender_id === otherUserId && msg.receiver_id === currentUserId)
    ).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    
    // Mark messages as read
    conversationMessages.forEach(msg => {
      if (msg.receiver_id === currentUserId && !msg.read) {
        db.messages.update(msg.id, { read: true });
      }
    });
    
    res.json(conversationMessages);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ message: 'Error fetching messages' });
  }
});

// Send a message
router.post('/', authenticateToken, (req, res) => {
  const { receiver_id, content } = req.body;
  
  if (!receiver_id || !content) {
    return res.status(400).json({ message: 'Receiver ID and content are required' });
  }
  
  try {
    const receiver = db.users.find(u => u.id === parseInt(receiver_id));
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }
    
    const message = db.messages.insert({
      sender_id: req.user.id,
      receiver_id: parseInt(receiver_id),
      content,
      read: false,
      created_at: new Date().toISOString()
    });
    
    // Emit socket event for real-time delivery
    const io = req.app.get('io');
    io.emit('new-message', {
      messageId: message.id,
      senderId: req.user.id,
      senderName: req.user.username,
      receiverId: parseInt(receiver_id),
      content,
      createdAt: message.created_at
    });
    
    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'message_sent',
      details: { receiver_id: parseInt(receiver_id) },
      created_at: new Date().toISOString()
    });
    
    res.status(201).json(message);
  } catch (err) {
    console.error('Error sending message:', err);
    res.status(500).json({ message: 'Error sending message' });
  }
});

// Mark messages as read
router.put('/:userId/read', authenticateToken, (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = parseInt(req.params.userId);
    
    const allMessages = db.messages.getAll();
    const unreadMessages = allMessages.filter(
      msg => msg.receiver_id === currentUserId && msg.sender_id === otherUserId && !msg.read
    );
    
    unreadMessages.forEach(msg => {
      db.messages.update(msg.id, { read: true });
    });
    
    res.json({ message: 'Messages marked as read', count: unreadMessages.length });
  } catch (err) {
    console.error('Error marking messages as read:', err);
    res.status(500).json({ message: 'Error marking messages as read' });
  }
});

// Delete a message
router.delete('/:messageId', authenticateToken, (req, res) => {
  try {
    const messageId = parseInt(req.params.messageId);
    const message = db.messages.find(m => m.id === messageId);
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    // Only sender can delete their own messages
    if (message.sender_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this message' });
    }
    
    db.messages.delete(messageId);
    
    // Log activity
    db.activityLogs.insert({
      user_id: req.user.id,
      action: 'message_deleted',
      details: { messageId },
      created_at: new Date().toISOString()
    });
    
    res.json({ message: 'Message deleted' });
  } catch (err) {
    console.error('Error deleting message:', err);
    res.status(500).json({ message: 'Error deleting message' });
  }
});

module.exports = router;
