/**
 * PostgreSQL Database Connection
 * Multi-tenant enterprise database management
 */

import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const poolConfig: PoolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'edunet',
  user: process.env.DB_USER || 'edunet',
  password: process.env.DB_PASSWORD || '',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

let pool: Pool;

export async function connectDatabase(): Promise<void> {
  try {
    pool = new Pool(poolConfig);
    
    // Test connection
    const client = await pool.connect();
    console.log('Database connection established');
    client.release();
  } catch (error) {
    console.error('Failed to connect to database:', error);
    throw error;
  }
}

export function getPool(): Pool {
  if (!pool) {
    throw new Error('Database pool not initialized. Call connectDatabase() first.');
  }
  return pool;
}

export async function query(text: string, params?: any[]): Promise<any> {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: result.rowCount });
    return result;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
}

export async function getClient() {
  const client = await pool.connect();
  return client;
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    console.log('Database connection closed');
  }
}

// Tenant-aware query helper
export async function tenantQuery(tenantId: string, text: string, params?: any[]): Promise<any> {
  const client = await getClient();
  try {
    await client.query('SET app.current_tenant_id = $1', [tenantId]);
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}
