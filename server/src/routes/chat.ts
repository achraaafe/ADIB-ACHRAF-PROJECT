/**
 * Chat Routes
 * Enterprise chat system with global, teachers-only, and per-class chats
 */

import { Router } from 'express';
import { emitToAll, emitToTeachers, emitToClass } from '../websocket/socket';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Configure multer for file uploads (disk storage)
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
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (_req: any, file: any, cb: any) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// In-memory storage for development (in production, use database)
interface ChatMessage {
  id: number;
  chat_type: 'global' | 'teachers' | 'class';
  class_id?: number;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  content: string;
  message_type: 'text' | 'image' | 'audio' | 'document';
  file_url?: string; // URL to uploaded file
  file_name?: string;
  file_type?: string;
  created_at: string;
}

let messages: ChatMessage[] = [];
let messageIdCounter = 1;

// Get messages by chat type
router.get('/:chatType', (req, res) => {
  try {
    const { chatType } = req.params;
    const { classId } = req.query;

    let filteredMessages: ChatMessage[];

    if (chatType === 'global') {
      filteredMessages = messages.filter(m => m.chat_type === 'global');
    } else if (chatType === 'teachers') {
      filteredMessages = messages.filter(m => m.chat_type === 'teachers');
    } else if (chatType === 'class') {
      if (!classId) {
        return res.status(400).json({ message: 'Class ID is required for class chat' });
      }
      filteredMessages = messages.filter(m => m.chat_type === 'class' && m.class_id === parseInt(classId as string));
    } else {
      return res.status(400).json({ message: 'Invalid chat type' });
    }

    return res.status(200).json(filteredMessages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Send text message
router.post('/:chatType', (req, res) => {
  try {
    const { chatType } = req.params;
    const { sender_id, sender_name, sender_role, content, class_id } = req.body;

    if (!sender_id || !sender_name || !sender_role || !content) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newMessage: ChatMessage = {
      id: messageIdCounter++,
      chat_type: chatType as 'global' | 'teachers' | 'class',
      class_id: class_id ? parseInt(class_id) : undefined,
      sender_id,
      sender_name,
      sender_role,
      content,
      message_type: 'text',
      created_at: new Date().toISOString()
    };

    messages.push(newMessage);
    console.log(`📨 New ${chatType} message from ${sender_name}:`, content);

    // Emit WebSocket event
    try {
      if (chatType === 'global') {
        emitToAll('chat-message', newMessage);
      } else if (chatType === 'teachers') {
        emitToTeachers('chat-message', newMessage);
      } else if (chatType === 'class') {
        emitToClass(class_id, 'chat-message', newMessage);
      }
      console.log(`✅ Message emitted to ${chatType} chat`);
    } catch (error) {
      console.log('❌ WebSocket not available for notification');
    }

    return res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Send file message (image, audio, document)
router.post('/:chatType/file', upload.single('file'), (req, res) => {
  try {
    const { chatType } = req.params;
    const { sender_id, sender_name, sender_role, class_id } = req.body;

    if (!sender_id || !sender_name || !sender_role || !req.file) {
      return res.status(400).json({ message: 'Missing required fields or file' });
    }

    const file = req.file;
    let messageType: 'image' | 'audio' | 'document';

    if (file.mimetype.startsWith('image/')) {
      messageType = 'image';
    } else if (file.mimetype.startsWith('audio/')) {
      messageType = 'audio';
    } else {
      messageType = 'document';
    }

    const newMessage: ChatMessage = {
      id: messageIdCounter++,
      chat_type: chatType as 'global' | 'teachers' | 'class',
      class_id: class_id ? parseInt(class_id) : undefined,
      sender_id,
      sender_name,
      sender_role,
      content: 'Message vocal',
      message_type: messageType,
      file_url: `/uploads/${file.filename}`,
      file_name: file.originalname,
      file_type: file.mimetype,
      created_at: new Date().toISOString()
    };

    messages.push(newMessage);
    console.log(`📨 New ${messageType} message from ${sender_name}:`, file.originalname);

    // Emit WebSocket event
    try {
      if (chatType === 'global') {
        emitToAll('chat-message', newMessage);
      } else if (chatType === 'teachers') {
        emitToTeachers('chat-message', newMessage);
      } else if (chatType === 'class') {
        emitToClass(class_id, 'chat-message', newMessage);
      }
      console.log(`✅ File message emitted to ${chatType} chat`);
    } catch (error) {
      console.log('❌ WebSocket not available for notification');
    }

    return res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error sending file message:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// Clear chat (admin only)
router.delete('/:chatType', (req, res) => {
  try {
    const { chatType } = req.params;
    const { classId } = req.query;

    if (chatType === 'global') {
      messages = messages.filter(m => m.chat_type !== 'global');
    } else if (chatType === 'teachers') {
      messages = messages.filter(m => m.chat_type !== 'teachers');
    } else if (chatType === 'class') {
      if (!classId) {
        return res.status(400).json({ message: 'Class ID is required for class chat' });
      }
      messages = messages.filter(m => !(m.chat_type === 'class' && m.class_id === parseInt(classId as string)));
    }

    console.log(`🗑️ Cleared ${chatType} chat`);
    return res.status(200).json({ message: 'Chat cleared' });
  } catch (error) {
    console.error('Error clearing chat:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
