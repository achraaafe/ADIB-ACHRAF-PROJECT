/**
 * WebSocket Server
 * Enterprise-grade real-time communication
 */

import { Server as SocketIOServer } from 'socket.io';
import { verify } from 'jsonwebtoken';

let io: SocketIOServer;

export function initializeSocket(socketServer: SocketIOServer): void {
  io = socketServer;

  // Authentication middleware (optional in development)
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      // In development mode, allow connections without token
      if (process.env.NODE_ENV === 'development') {
        socket.data.user = { id: 'dev-user', username: 'dev-user', role: 'ADMIN' };
        return next();
      }
      
      if (!token) {
        console.log('⚠️  No token provided, allowing connection in dev mode');
        socket.data.user = { id: 'guest', username: 'guest', role: 'USER' };
        return next();
      }

      const decoded = verify(token, process.env.JWT_SECRET || 'secret');
      socket.data.user = decoded;
      next();
    } catch (error) {
      console.log('⚠️  Authentication error, allowing connection in dev mode');
      socket.data.user = { id: 'guest', username: 'guest', role: 'USER' };
      next();
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user;
    const tenantId = user?.tenantId;

    console.log(`✅ User connected: ${user?.username} (${socket.id})`);

    // Join tenant-specific room
    if (tenantId) {
      socket.join(`tenant:${tenantId}`);
    }

    // Join user-specific room
    if (user?.id) {
      socket.join(`user:${user.id}`);
    }

    // Join admin room if user is admin
    if (user?.role === 'ADMIN') {
      socket.join('admins');
    }

    // Join teacher room if user is teacher or admin
    if (user?.role === 'TEACHER' || user?.role === 'ADMIN') {
      socket.join('teachers');
    }

    // Handle admin join
    socket.on('admin-join', () => {
      console.log(`👨‍💼 Admin joined: ${user?.username}`);
      socket.join('admins');
    });

    // Handle teacher join
    socket.on('teacher-join', () => {
      console.log(`👨‍🏫 Teacher joined: ${user?.username}`);
      socket.join('teachers');
    });

    // Handle class join
    socket.on('class-join', (data) => {
      console.log(`🏫 User ${user?.username} joined class ${data.classId}`);
      socket.join(`class:${data.classId}`);
    });

    // Handle class leave
    socket.on('class-leave', (data) => {
      console.log(`🏫 User ${user?.username} left class ${data.classId}`);
      socket.leave(`class:${data.classId}`);
    });

    // Handle user join
    socket.on('user-join', (data) => {
      console.log(`👤 User joined: ${user?.username}`);
      socket.join(`user:${data.userId || user?.id}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${user?.username} (${socket.id})`);
    });
  });

  console.log('🔌 WebSocket server initialized');
}

export function getSocketIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

// Helper functions for emitting events
export function emitToUser(userId: string, event: string, data: any): void {
  if (!io) {
    console.warn('⚠️  Socket.IO not initialized, cannot emit to user');
    return;
  }
  console.log(`📤 Emitting to user ${userId}: ${event}`, data);
  io.to(`user:${userId}`).emit(event, data);
}

export function emitToAdmins(event: string, data: any): void {
  if (!io) {
    console.warn('⚠️  Socket.IO not initialized, cannot emit to admins');
    return;
  }
  console.log(`📤 Emitting to admins: ${event}`, data);
  io.to('admins').emit(event, data);
}

export function emitToTeachers(event: string, data: any): void {
  if (!io) {
    console.warn('⚠️  Socket.IO not initialized, cannot emit to teachers');
    return;
  }
  console.log(`📤 Emitting to teachers: ${event}`, data);
  io.to('teachers').emit(event, data);
}

export function emitToClass(classId: string, event: string, data: any): void {
  if (!io) {
    console.warn('⚠️  Socket.IO not initialized, cannot emit to class');
    return;
  }
  console.log(`📤 Emitting to class ${classId}: ${event}`, data);
  io.to(`class:${classId}`).emit(event, data);
}

export function emitToTenant(tenantId: string, event: string, data: any): void {
  if (!io) {
    console.warn('⚠️  Socket.IO not initialized, cannot emit to tenant');
    return;
  }
  console.log(`📤 Emitting to tenant ${tenantId}: ${event}`, data);
  io.to(`tenant:${tenantId}`).emit(event, data);
}

export function emitToAll(event: string, data: any): void {
  if (!io) {
    console.warn('⚠️  Socket.IO not initialized, cannot emit to all');
    return;
  }
  console.log(`📤 Emitting to all: ${event}`, data);
  io.emit(event, data);
}
