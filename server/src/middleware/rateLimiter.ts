/**
 * Rate Limiting Middleware
 * Enterprise-grade rate limiting with Redis backend
 */

import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { getRateLimit, incrementRateLimit } from '../cache/redis';

// General rate limiter
export const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: {
    error: true,
    message: 'Too many requests from this IP, please try again later',
    statusCode: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'development', // Skip rate limiting in development
});

// API rate limiter (stricter)
export const apiRateLimiter = rateLimit({
  windowMs: parseInt(process.env.API_RATE_LIMIT_WINDOW_MS || '60000'), // 1 minute
  max: parseInt(process.env.API_RATE_LIMIT_MAX_REQUESTS || '30'),
  message: {
    error: true,
    message: 'API rate limit exceeded, please try again later',
    statusCode: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Redis-based rate limiter for distributed systems
export async function redisRateLimiter(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const key = `ratelimit:${req.ip}:${req.path}`;
  const limit = 30; // requests per minute
  const window = 60; // seconds

  try {
    const current = await incrementRateLimit(key, window);
    
    if (current > limit) {
      res.status(429).json({
        error: true,
        message: 'Rate limit exceeded',
        statusCode: 429,
        retryAfter: window
      });
      return;
    }

    // Add rate limit headers
    res.setHeader('X-RateLimit-Limit', limit.toString());
    res.setHeader('X-RateLimit-Remaining', (limit - current).toString());
    res.setHeader('X-RateLimit-Reset', new Date(Date.now() + window * 1000).toISOString());

    next();
  } catch (error) {
    // If Redis fails, allow the request (fail open)
    console.error('Rate limiter error:', error);
    next();
  }
}

// Auth-specific rate limiter
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: {
    error: true,
    message: 'Too many authentication attempts, please try again later',
    statusCode: 429
  },
  skipSuccessfulRequests: true,
});
