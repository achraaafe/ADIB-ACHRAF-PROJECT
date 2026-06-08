const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { chats } = require('../database');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Get messages by chat type
router.get('/:chatType', (req, res) => {
  try {
    const { chatType } = req.params;
    const { classId } = req.query;
    
    let messages = chats.getAll();
    
    // Filter by chat type
    if (chatType === 'global') {
      messages = messages.filter(m => m.chat_type === 'global');
    } else if (chatType === 'teachers') {
      messages = messages.filter(m => m.chat_type === 'teachers');
    } else if (chatType === 'class' && classId) {
      messages = messages.filter(m => m.chat_type === 'class' && m.class_id == classId);
    }
    
    // Sort by created_at
    messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    
    // Clean messages to remove any nested objects that could cause rendering issues
    const cleanedMessages = messages.map(msg => {
      const { sender, reply_to, ...rest } = msg;
      return rest;
    });
    
    res.json(cleanedMessages);
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

// Send text message
router.post('/:chatType', (req, res) => {
  try {
    const { chatType } = req.params;
    const messageData = {
      chat_type: chatType,
      sender_id: req.body.sender_id,
      sender_name: req.body.sender_name,
      sender_role: req.body.sender_role,
      content: req.body.content,
      class_id: req.body.class_id,
      reply_to: req.body.reply_to,
      reply_to_content: req.body.reply_to_content,
      reply_to_name: req.body.reply_to_name,
      created_at: new Date().toISOString(),
      reactions: {},
      pinned: false,
      edited: false
    };
    
    const newMessage = chats.insert(messageData);
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('chat-message', newMessage);
    }
    
    res.json(newMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Send file message
router.post('/:chatType/file', upload.single('file'), (req, res) => {
  try {
    const { chatType } = req.params;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const messageData = {
      chat_type: chatType,
      sender_id: req.body.sender_id,
      sender_name: req.body.sender_name,
      sender_role: req.body.sender_role,
      content: req.body.content || '',
      class_id: req.body.class_id,
      reply_to: req.body.reply_to,
      reply_to_content: req.body.reply_to_content,
      reply_to_name: req.body.reply_to_name,
      file_url: `/uploads/${req.file.filename}`,
      file_name: req.file.originalname,
      file_type: req.file.mimetype,
      file_size: req.file.size,
      created_at: new Date().toISOString(),
      reactions: {},
      pinned: false,
      edited: false
    };
    
    const newMessage = chats.insert(messageData);
    
    console.log('File message saved:', newMessage);
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('chat-message', newMessage);
      console.log('Emitted chat-message event for file:', newMessage.file_name);
    }
    
    res.json(newMessage);
  } catch (error) {
    console.error('Error sending file message:', error);
    res.status(500).json({ error: 'Failed to send file message' });
  }
});

// Edit message
router.put('/message/:messageId', (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    
    const updatedMessage = chats.update(parseInt(messageId), {
      content,
      edited: true
    });
    
    if (!updatedMessage) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('message-updated', updatedMessage);
    }
    
    res.json(updatedMessage);
  } catch (error) {
    console.error('Error editing message:', error);
    res.status(500).json({ error: 'Failed to edit message' });
  }
});

// Delete message
router.delete('/message/:messageId', (req, res) => {
  try {
    const { messageId } = req.params;
    
    const deleted = chats.delete(parseInt(messageId));
    
    if (!deleted) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('message-deleted', { messageId });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// Pin message
router.put('/message/:messageId/pin', (req, res) => {
  try {
    const { messageId } = req.params;
    
    const updatedMessage = chats.update(parseInt(messageId), {
      pinned: true
    });
    
    if (!updatedMessage) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('message-pinned', updatedMessage);
    }
    
    res.json(updatedMessage);
  } catch (error) {
    console.error('Error pinning message:', error);
    res.status(500).json({ error: 'Failed to pin message' });
  }
});

// Unpin message
router.put('/message/:messageId/unpin', (req, res) => {
  try {
    const { messageId } = req.params;
    
    const updatedMessage = chats.update(parseInt(messageId), {
      pinned: false
    });
    
    if (!updatedMessage) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('message-unpinned', updatedMessage);
    }
    
    res.json(updatedMessage);
  } catch (error) {
    console.error('Error unpinning message:', error);
    res.status(500).json({ error: 'Failed to unpin message' });
  }
});

// Add reaction to message
router.post('/message/:messageId/reaction', (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    
    const message = chats.find(m => m.id === parseInt(messageId));
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    const reactions = message.reactions || {};
    reactions[emoji] = (reactions[emoji] || 0) + 1;
    
    const updatedMessage = chats.update(parseInt(messageId), { reactions });
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('message-reacted', { messageId, emoji, reactions });
    }
    
    res.json(updatedMessage);
  } catch (error) {
    console.error('Error adding reaction:', error);
    res.status(500).json({ error: 'Failed to add reaction' });
  }
});

// Remove reaction from message
router.delete('/message/:messageId/reaction/:emoji', (req, res) => {
  try {
    const { messageId, emoji } = req.params;
    
    const message = chats.find(m => m.id === parseInt(messageId));
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    const reactions = message.reactions || {};
    if (reactions[emoji]) {
      reactions[emoji] = Math.max(0, reactions[emoji] - 1);
      if (reactions[emoji] === 0) {
        delete reactions[emoji];
      }
    }
    
    const updatedMessage = chats.update(parseInt(messageId), { reactions });
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('message-unreacted', { messageId, emoji, reactions });
    }
    
    res.json(updatedMessage);
  } catch (error) {
    console.error('Error removing reaction:', error);
    res.status(500).json({ error: 'Failed to remove reaction' });
  }
});

// Clear chat (admin only)
router.delete('/:chatType', (req, res) => {
  try {
    const { chatType } = req.params;
    const { classId } = req.query;
    
    let messages = chats.getAll();
    
    // Filter messages to delete
    if (chatType === 'global') {
      messages = messages.filter(m => m.chat_type === 'global');
    } else if (chatType === 'teachers') {
      messages = messages.filter(m => m.chat_type === 'teachers');
    } else if (chatType === 'class' && classId) {
      messages = messages.filter(m => m.chat_type === 'class' && m.class_id == classId);
    }
    
    // Delete each message
    messages.forEach(msg => chats.delete(msg.id));
    
    // Emit via WebSocket if available
    const io = req.app.get('io');
    if (io) {
      io.emit('chat-cleared', { chatType, classId });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error clearing chat:', error);
    res.status(500).json({ error: 'Failed to clear chat' });
  }
});

module.exports = router;
