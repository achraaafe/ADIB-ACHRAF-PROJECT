/**
 * EDUNET Enterprise - Main Application Entry Point
 * Global Network Access Control Platform
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import path from 'path';
import { connectDatabase } from './database/connection';
import { connectRedis } from './cache/redis';
import { initializeSocket } from './websocket/socket';
import { errorHandler } from './middleware/errorHandler';
import { errorMonitor, getErrorLogs } from './middleware/errorMonitor';
import { rateLimiter } from './middleware/rateLimiter';
import { requestLogger } from './middleware/requestLogger';
import { metricsMiddleware } from './middleware/metrics';
import authRoutes from './routes/auth';
import tenantRoutes from './routes/tenants';
import userRoutes from './routes/users';
import policyRoutes from './routes/policies';
import requestRoutes from './routes/requests';
import sessionRoutes from './routes/sessions';
import classRoutes from './routes/classes';
import siteRoutes from './routes/sites';
import departmentRoutes from './routes/departments';
import networkRoutes from './routes/network';
import analyticsRoutes from './routes/analytics';
import auditRoutes from './routes/audit';
import webhookRoutes from './routes/webhooks';
import chatRoutes from './routes/chat';

// Import admin routes from JavaScript for compatibility
const adminRoutes = require('../routes/admin');

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Compression middleware
app.use(compression());

// Request logging
app.use(morgan('combined'));
app.use(requestLogger);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use('/api/', rateLimiter);

// Metrics middleware
app.use(metricsMiddleware);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '2.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/users', userRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/network', networkRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/chat', chatRoutes);

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Admin routes (alias for frontend compatibility)
app.use('/api/admin', adminRoutes);
app.use('/api/admin/requests', requestRoutes);
app.use('/api/admin/sessions', sessionRoutes);
app.use('/api/admin/users', userRoutes);

// Error monitoring endpoint (must be before 404 handler)
app.get('/api/monitor/errors', (_req, res) => {
  const errorLogs = getErrorLogs();
  res.json({
    totalErrors: errorLogs.length,
    recentErrors: errorLogs.slice(-10),
    allErrors: errorLogs
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware (must be last)
app.use(errorMonitor);
app.use(errorHandler);

// Error monitoring endpoint
app.get('/api/monitor/errors', (_req, res) => {
  const errorLogs = getErrorLogs();
  res.json({
    totalErrors: errorLogs.length,
    recentErrors: errorLogs.slice(-10),
    allErrors: errorLogs
  });
});

// Initialize services
async function initializeServices() {
  try {
    // Connect to PostgreSQL database (optional in development)
    if (process.env.NODE_ENV !== 'development') {
      await connectDatabase();
      console.log('✅ Database connected successfully');
    } else {
      console.log('⚠️  Development mode: Skipping database connection');
    }

    // Connect to Redis (optional in development)
    if (process.env.NODE_ENV !== 'development') {
      await connectRedis();
      console.log('✅ Redis connected successfully');
    } else {
      console.log('⚠️  Development mode: Skipping Redis connection');
    }

    // Initialize Socket.IO
    initializeSocket(io);
    console.log('✅ WebSocket initialized');
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.log('⚠️  Development mode: Continuing despite service initialization errors');
    } else {
      console.error('❌ Failed to initialize services:', error);
      process.exit(1);
    }
  }
}

// Start server
const PORT = process.env.PORT || 5000;

async function startServer() {
  await initializeServices();
  
  httpServer.listen(PORT, () => {
    console.log('🚀 EDUNET Enterprise Server started');
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📊 Metrics available at http://localhost:${process.env.PROMETHEUS_PORT || 9090}/metrics`);
  });
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

// Start the server
startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

export { app, io };
