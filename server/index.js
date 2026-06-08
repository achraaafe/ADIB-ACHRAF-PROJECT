const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Make io accessible to routes
app.set('io', io);

// Import and start policy scheduler
const PolicyScheduler = require('./services/scheduler');
const scheduler = new PolicyScheduler(io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/requests', require('./routes/requests'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/classes', require('./routes/classes'));
app.use('/api/enrollments', require('./routes/enrollments'));
app.use('/api/policies', require('./routes/policies'));
app.use('/api/timetables', require('./routes/timetables'));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-admin', () => {
    socket.join('admin');
    console.log('Admin joined');
  });

  socket.on('join-user', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined`);
  });

  // Chat events
  socket.on('user-typing', (data) => {
    socket.broadcast.emit('user-typing', data);
  });

  socket.on('class-join', (data) => {
    socket.join(`class-${data.classId}`);
    console.log(`User joined class ${data.classId}`);
  });

  socket.on('class-leave', (data) => {
    socket.leave(`class-${data.classId}`);
    console.log(`User left class ${data.classId}`);
  });

  socket.on('user-online', (data) => {
    socket.broadcast.emit('user-online', data);
  });

  socket.on('user-offline', (data) => {
    socket.broadcast.emit('user-offline', data);
  });

  // WebRTC signaling for calls
  socket.on('call-offer', (data) => {
    socket.to(`user-${data.targetUserId}`).emit('call-offer', {
      offer: data.offer,
      callerId: data.callerId,
      callerName: data.callerName,
      callType: data.callType
    });
  });

  socket.on('call-answer', (data) => {
    socket.to(`user-${data.callerId}`).emit('call-answer', {
      answer: data.answer,
      targetUserId: data.targetUserId
    });
  });

  socket.on('ice-candidate', (data) => {
    socket.to(`user-${data.targetUserId}`).emit('ice-candidate', {
      candidate: data.candidate,
      senderId: data.senderId
    });
  });

  socket.on('call-ended', (data) => {
    socket.to(`user-${data.targetUserId}`).emit('call-ended', {
      callerId: data.callerId
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Start the policy scheduler
  scheduler.start();
  console.log('Policy scheduler started');
});
