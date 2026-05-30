/**
 * Audit Logging Service
 * Immutable audit trail for compliance and security
 */

import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { AuditLog } from '../models/auditLog';

interface AuditEvent {
  tenantId?: string;
  userId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
  metadata?: any;
}

/**
 * Log audit event with digital signature for immutability
 */
export async function logAuditEvent(event: AuditEvent): Promise<void> {
  try {
    // Create audit log entry
    const auditLog = await AuditLog.create({
      id: uuidv4(),
      tenantId: event.tenantId,
      userId: event.userId,
      action: event.action,
      resourceType: event.resourceType,
      resourceId: event.resourceId,
      oldValues: event.oldValues,
      newValues: event.newValues,
      ipAddress: event.ipAddress,
      userAgent: event.userAgent,
      metadata: event.metadata || {},
      signature: generateSignature(event),
      createdAt: new Date()
    });

    // Publish to Redis for real-time monitoring
    const redis = require('../cache/redis');
    await redis.publish('audit:events', JSON.stringify(auditLog));

    return auditLog;
  } catch (error) {
    console.error('Failed to log audit event:', error);
    throw error;
  }
}

/**
 * Generate digital signature for audit log
 */
function generateSignature(event: AuditEvent): string {
  const data = JSON.stringify({
    action: event.action,
    resourceType: event.resourceType,
    resourceId: event.resourceId,
    timestamp: new Date().toISOString()
  });

  const secret = process.env.AUDIT_SIGNATURE_SECRET || 'default_secret';
  return crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');
}

/**
 * Verify audit log signature
 */
export function verifyAuditSignature(auditLog: any): boolean {
  const data = JSON.stringify({
    action: auditLog.action,
    resourceType: auditLog.resourceType,
    resourceId: auditLog.resourceId,
    timestamp: auditLog.createdAt
  });

  const secret = process.env.AUDIT_SIGNATURE_SECRET || 'default_secret';
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');

  return auditLog.signature === expectedSignature;
}

/**
 * Get audit logs with filtering
 */
export async function getAuditLogs(filters: {
  tenantId?: string;
  userId?: string;
  action?: string;
  resourceType?: string;
  resourceId?: string;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}): Promise<{ logs: any[]; total: number; pagination: any }> {
  const query: any = {};

  if (filters.tenantId) query.tenantId = filters.tenantId;
  if (filters.userId) query.userId = filters.userId;
  if (filters.action) query.action = filters.action;
  if (filters.resourceType) query.resourceType = filters.resourceType;
  if (filters.resourceId) query.resourceId = filters.resourceId;

  if (filters.startDate || filters.endDate) {
    query.createdAt = {};
    if (filters.startDate) query.createdAt.$gte = filters.startDate;
    if (filters.endDate) query.createdAt.$lte = filters.endDate;
  }

  const page = filters.page || 1;
  const limit = filters.limit || 50;
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(query)
  ]);

  return {
    logs,
    total,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      total
    }
  };
}

/**
 * Export audit logs to CSV
 */
export async function exportAuditLogsToCSV(filters: any): Promise<string> {
  const { logs } = await getAuditLogs(filters);

  const headers = [
    'Timestamp',
    'Tenant ID',
    'User ID',
    'Action',
    'Resource Type',
    'Resource ID',
    'IP Address',
    'User Agent',
    'Signature'
  ];

  const rows = logs.map(log => [
    log.createdAt,
    log.tenantId,
    log.userId,
    log.action,
    log.resourceType,
    log.resourceId,
    log.ipAddress,
    log.userAgent,
    log.signature
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  return csvContent;
}

/**
 * Export audit logs to JSON
 */
export async function exportAuditLogsToJSON(filters: any): Promise<string> {
  const { logs } = await getAuditLogs(filters);
  return JSON.stringify(logs, null, 2);
}

/**
 * Get audit statistics
 */
export async function getAuditStats(filters: {
  tenantId?: string;
  startDate?: Date;
  endDate?: Date;
}): Promise<any> {
  const query: any = {};

  if (filters.tenantId) query.tenantId = filters.tenantId;

  if (filters.startDate || filters.endDate) {
    query.createdAt = {};
    if (filters.startDate) query.createdAt.$gte = filters.startDate;
    if (filters.endDate) query.createdAt.$lte = filters.endDate;
  }

  const [
    totalLogs,
    actionCounts,
    resourceTypeCounts,
    userCounts
  ] = await Promise.all([
    AuditLog.countDocuments(query),
    AuditLog.aggregate([
      { $match: query },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    AuditLog.aggregate([
      { $match: query },
      { $group: { _id: '$resourceType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    AuditLog.aggregate([
      { $match: query },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ])
  ]);

  return {
    totalLogs,
    topActions: actionCounts,
    topResourceTypes: resourceTypeCounts,
    topUsers: userCounts
  };
}

/**
 * Middleware to automatically log audit events
 */
export function auditLogMiddleware(action: string, resourceType: string) {
  return async (req: any, res: any, next: any) => {
    // Store original send to intercept response
    const originalSend = res.send;

    res.send = function (data: any) {
      // Log after response is sent
      setImmediate(async () => {
        try {
          await logAuditEvent({
            tenantId: req.user?.tenantId,
            userId: req.user?.id,
            action,
            resourceType,
            resourceId: req.params?.id || req.body?.id,
            oldValues: req.body?._oldValues,
            newValues: req.body,
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
            metadata: {
              method: req.method,
              path: req.path,
              statusCode: res.statusCode
            }
          });
        } catch (error) {
          console.error('Failed to log audit event:', error);
        }
      });

      // Call original send
      originalSend.call(this, data);
    };

    next();
  };
}

/**
 * Apply data retention policy
 */
export async function applyDataRetentionPolicy(retentionDays: number): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

  const result = await AuditLog.deleteMany({
    createdAt: { $lt: cutoffDate }
  });

  return result.deletedCount || 0;
}

/**
 * Verify audit log integrity
 */
export async function verifyAuditLogIntegrity(auditLogId: string): Promise<boolean> {
  const auditLog = await AuditLog.findById(auditLogId);
  
  if (!auditLog) {
    return false;
  }

  return verifyAuditSignature(auditLog);
}

/**
 * Get audit logs by resource
 */
export async function getAuditLogsByResource(
  resourceType: string,
  resourceId: string,
  options?: { limit?: number }
): Promise<any[]> {
  const limit = options?.limit || 100;

  return AuditLog.find({
    resourceType,
    resourceId
  })
    .sort({ createdAt: -1 })
    .limit(limit);
}

/**
 * Get audit logs by user
 */
export async function getAuditLogsByUser(
  userId: string,
  options?: { limit?: number; startDate?: Date; endDate?: Date }
): Promise<any[]> {
  const limit = options?.limit || 100;
  const query: any = { userId };

  if (options?.startDate || options?.endDate) {
    query.createdAt = {};
    if (options.startDate) query.createdAt.$gte = options.startDate;
    if (options.endDate) query.createdAt.$lte = options.endDate;
  }

  return AuditLog.find(query)
    .sort({ createdAt: -1 })
    .limit(limit);
}

/**
 * Get audit logs by action
 */
export async function getAuditLogsByAction(
  action: string,
  options?: { limit?: number; startDate?: Date; endDate?: Date }
): Promise<any[]> {
  const limit = options?.limit || 100;
  const query: any = { action };

  if (options?.startDate || options?.endDate) {
    query.createdAt = {};
    if (options.startDate) query.createdAt.$gte = options.startDate;
    if (options.endDate) query.createdAt.$lte = options.endDate;
  }

  return AuditLog.find(query)
    .sort({ createdAt: -1 })
    .limit(limit);
}
