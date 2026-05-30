/**
 * Redis Cache Connection
 * Enterprise caching and session management
 */

import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

let redisClient: Redis;

export async function connectRedis(): Promise<void> {
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        if (times > 3) {
          console.error('Redis connection failed after 3 retries');
          return null;
        }
        return Math.min(times * 100, 3000);
      },
    });

    redisClient.on('connect', () => {
      console.log('Redis connected successfully');
    });

    redisClient.on('error', (error) => {
      console.error('Redis connection error:', error);
    });

    // Test connection
    await redisClient.ping();
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
    throw error;
  }
}

export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.');
  }
  return redisClient;
}

// Cache helpers
export async function cacheSet(key: string, value: any, ttl: number = 3600): Promise<void> {
  await redisClient.setex(key, ttl, JSON.stringify(value));
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const value = await redisClient.get(key);
  if (value === null) return null;
  return JSON.parse(value) as T;
}

export async function cacheDelete(key: string): Promise<void> {
  await redisClient.del(key);
}

export async function cacheDeletePattern(pattern: string): Promise<void> {
  const keys = await redisClient.keys(pattern);
  if (keys.length > 0) {
    await redisClient.del(...keys);
  }
}

// Session management
export async function setSession(sessionId: string, data: any, ttl: number = 86400): Promise<void> {
  await cacheSet(`session:${sessionId}`, data, ttl);
}

export async function getSession<T>(sessionId: string): Promise<T | null> {
  return await cacheGet<T>(`session:${sessionId}`);
}

export async function deleteSession(sessionId: string): Promise<void> {
  await cacheDelete(`session:${sessionId}`);
}

// Rate limiting
export async function incrementRateLimit(key: string, window: number = 60): Promise<number> {
  const current = await redisClient.incr(key);
  if (current === 1) {
    await redisClient.expire(key, window);
  }
  return current;
}

export async function getRateLimit(key: string): Promise<number> {
  const value = await redisClient.get(key);
  return value ? parseInt(value) : 0;
}

// Pub/Sub for real-time updates
export async function publish(channel: string, message: any): Promise<void> {
  await redisClient.publish(channel, JSON.stringify(message));
}

export async function subscribe(channel: string, callback: (message: any) => void): Promise<void> {
  const subscriber = redisClient.duplicate();
  await subscriber.subscribe(channel);
  subscriber.on('message', (receivedChannel, message) => {
    if (receivedChannel === channel) {
      callback(JSON.parse(message));
    }
  });
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    console.log('Redis connection closed');
  }
}
