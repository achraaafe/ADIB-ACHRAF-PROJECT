/**
 * Role-Based Access Control (RBAC)
 * Enterprise-grade permission management
 */

import { User } from '../models/user';
import { Role } from '../models/role';
import { Permission } from '../models/permission';

interface PermissionCheck {
  resource: string;
  action: string;
}

/**
 * Check if user has specific permission
 */
export async function hasPermission(
  userId: string,
  resource: string,
  action: string
): Promise<boolean> {
  try {
    const user = await User.findById(userId).populate('roles');
    
    if (!user) {
      return false;
    }

    // Super admin has all permissions
    if (user.role === 'super_admin') {
      return true;
    }

    // Check user's roles
    for (const role of user.roles || []) {
      const roleData = await Role.findById(role);
      
      if (roleData && roleData.permissions) {
        const hasPermission = roleData.permissions.some((perm: any) =>
          perm.resource === resource && perm.action === action
        );
        
        if (hasPermission) {
          return true;
        }
      }
    }

    return false;
  } catch (error) {
    console.error('Permission check error:', error);
    return false;
  }
}

/**
 * Check if user has any of the specified permissions
 */
export async function hasAnyPermission(
  userId: string,
  permissions: PermissionCheck[]
): Promise<boolean> {
  for (const perm of permissions) {
    if (await hasPermission(userId, perm.resource, perm.action)) {
      return true;
    }
  }
  return false;
}

/**
 * Check if user has all specified permissions
 */
export async function hasAllPermissions(
  userId: string,
  permissions: PermissionCheck[]
): Promise<boolean> {
  for (const perm of permissions) {
    if (!await hasPermission(userId, perm.resource, perm.action)) {
      return false;
    }
  }
  return true;
}

/**
 * Get all permissions for user
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  const user = await User.findById(userId).populate('roles');
  
  if (!user) {
    return [];
  }

  // Super admin has all permissions
  if (user.role === 'super_admin') {
    const allPermissions = await Permission.find({});
    return allPermissions.map(p => p.name);
  }

  const permissions: string[] = [];
  
  for (const role of user.roles || []) {
    const roleData = await Role.findById(role);
    
    if (roleData && roleData.permissions) {
      permissions.push(...roleData.permissions.map((p: any) => p.name));
    }
  }

  return [...new Set(permissions)]; // Remove duplicates
}

/**
 * Assign role to user
 */
export async function assignRole(
  userId: string,
  roleId: string,
  assignedBy: string
): Promise<void> {
  await User.findByIdAndUpdate(userId, {
    $push: { roles: roleId }
  });

  // Log audit event
  await logAuditEvent({
    userId: assignedBy,
    action: 'role.assigned',
    resourceType: 'users',
    resourceId: userId,
    newValues: { roleId }
  });
}

/**
 * Remove role from user
 */
export async function removeRole(
  userId: string,
  roleId: string,
  removedBy: string
): Promise<void> {
  await User.findByIdAndUpdate(userId, {
    $pull: { roles: roleId }
  });

  // Log audit event
  await logAuditEvent({
    userId: removedBy,
    action: 'role.removed',
    resourceType: 'users',
    resourceId: userId,
    oldValues: { roleId }
  });
}

/**
 * Create custom role
 */
export async function createRole(
  tenantId: string,
  name: string,
  description: string,
  permissions: string[],
  createdBy: string
): Promise<any> {
  const role = await Role.create({
    tenantId,
    name,
    description,
    permissions: permissions.map(p => ({ name: p })),
    createdBy
  });

  // Log audit event
  await logAuditEvent({
    userId: createdBy,
    action: 'role.created',
    resourceType: 'roles',
    resourceId: role.id,
    newValues: { name, permissions }
  });

  return role;
}

/**
 * Update role
 */
export async function updateRole(
  roleId: string,
  updates: any,
  updatedBy: string
): Promise<void> {
  const oldRole = await Role.findById(roleId);
  
  await Role.findByIdAndUpdate(roleId, updates);

  // Log audit event
  await logAuditEvent({
    userId: updatedBy,
    action: 'role.updated',
    resourceType: 'roles',
    resourceId: roleId,
    oldValues: oldRole,
    newValues: updates
  });
}

/**
 * Delete role
 */
export async function deleteRole(
  roleId: string,
  deletedBy: string
): Promise<void> {
  const role = await Role.findById(roleId);
  
  // Remove role from all users
  await User.updateMany(
    { roles: roleId },
    { $pull: { roles: roleId } }
  );

  await Role.findByIdAndDelete(roleId);

  // Log audit event
  await logAuditEvent({
    userId: deletedBy,
    action: 'role.deleted',
    resourceType: 'roles',
    resourceId: roleId,
    oldValues: role
  });
}

/**
 * Create permission
 */
export async function createPermission(
  name: string,
  description: string,
  resource: string,
  action: string
): Promise<any> {
  const permission = await Permission.create({
    name,
    description,
    resource,
    action
  });

  return permission;
}

/**
 * Middleware to require specific permission
 */
export function requirePermission(resource: string, action: string) {
  return async (req: any, res: any, next: any) => {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        error: true,
        message: 'Authentication required'
      });
    }

    const hasPerm = await hasPermission(userId, resource, action);
    
    if (!hasPerm) {
      return res.status(403).json({
        error: true,
        message: 'Insufficient permissions',
        required: { resource, action }
      });
    }

    next();
  };
}

/**
 * Middleware to require any of specified permissions
 */
export function requireAnyPermission(permissions: PermissionCheck[]) {
  return async (req: any, res: any, next: any) => {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        error: true,
        message: 'Authentication required'
      });
    }

    const hasPerm = await hasAnyPermission(userId, permissions);
    
    if (!hasPerm) {
      return res.status(403).json({
        error: true,
        message: 'Insufficient permissions',
        required: permissions
      });
    }

    next();
  };
}

/**
 * Middleware to require all specified permissions
 */
export function requireAllPermissions(permissions: PermissionCheck[]) {
  return async (req: any, res: any, next: any) => {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        error: true,
        message: 'Authentication required'
      });
    }

    const hasPerm = await hasAllPermissions(userId, permissions);
    
    if (!hasPerm) {
      return res.status(403).json({
        error: true,
        message: 'Insufficient permissions',
        required: permissions
      });
    }

    next();
  };
}

/**
 * Middleware to require specific role
 */
export function requireRole(role: string | string[]) {
  return async (req: any, res: any, next: any) => {
    const user = req.user;
    
    if (!user) {
      return res.status(401).json({
        error: true,
        message: 'Authentication required'
      });
    }

    const roles = Array.isArray(role) ? role : [role];
    const hasRole = roles.includes(user.role);
    
    if (!hasRole) {
      return res.status(403).json({
        error: true,
        message: 'Insufficient role',
        required: roles
      });
    }

    next();
  };
}

/**
 * Helper function to log audit events
 */
async function logAuditEvent(event: any): Promise<void> {
  const AuditLog = require('../models/auditLog').default;
  
  await AuditLog.create({
    tenantId: event.userId ? (await User.findById(event.userId))?.tenantId : null,
    userId: event.userId,
    action: event.action,
    resourceType: event.resourceType,
    resourceId: event.resourceId,
    oldValues: event.oldValues,
    newValues: event.newValues,
    ipAddress: event.ipAddress,
    userAgent: event.userAgent,
    metadata: event.metadata || {}
  });
}

/**
 * Default system roles
 */
export const DEFAULT_ROLES = {
  SUPER_ADMIN: {
    name: 'Super Admin',
    description: 'Full access to all features',
    permissions: ['*']
  },
  ADMIN: {
    name: 'Admin',
    description: 'Administrative access within tenant',
    permissions: [
      'users.create', 'users.read', 'users.update', 'users.delete',
      'policies.create', 'policies.read', 'policies.update', 'policies.delete',
      'requests.approve', 'requests.reject', 'requests.read',
      'classes.create', 'classes.read', 'classes.update', 'classes.delete',
      'sites.create', 'sites.read', 'sites.update', 'sites.delete',
      'analytics.read',
      'audit.read'
    ]
  },
  MODERATOR: {
    name: 'Moderator',
    description: 'Can manage requests and view analytics',
    permissions: [
      'requests.approve', 'requests.reject', 'requests.read',
      'classes.read',
      'analytics.read'
    ]
  },
  USER: {
    name: 'User',
    description: 'Standard user access',
    permissions: [
      'requests.create',
      'requests.read.own',
      'sessions.read.own'
    ]
  }
};

/**
 * Initialize default permissions
 */
export async function initializeDefaultPermissions(): Promise<void> {
  const permissions = [
    // User permissions
    { name: 'users.create', description: 'Create users', resource: 'users', action: 'create' },
    { name: 'users.read', description: 'View users', resource: 'users', action: 'read' },
    { name: 'users.update', description: 'Update users', resource: 'users', action: 'update' },
    { name: 'users.delete', description: 'Delete users', resource: 'users', action: 'delete' },
    
    // Policy permissions
    { name: 'policies.create', description: 'Create policies', resource: 'policies', action: 'create' },
    { name: 'policies.read', description: 'View policies', resource: 'policies', action: 'read' },
    { name: 'policies.update', description: 'Update policies', resource: 'policies', action: 'update' },
    { name: 'policies.delete', description: 'Delete policies', resource: 'policies', action: 'delete' },
    
    // Request permissions
    { name: 'requests.create', description: 'Create access requests', resource: 'requests', action: 'create' },
    { name: 'requests.read', description: 'View access requests', resource: 'requests', action: 'read' },
    { name: 'requests.read.own', description: 'View own requests', resource: 'requests', action: 'read' },
    { name: 'requests.approve', description: 'Approve requests', resource: 'requests', action: 'approve' },
    { name: 'requests.reject', description: 'Reject requests', resource: 'requests', action: 'reject' },
    
    // Class permissions
    { name: 'classes.create', description: 'Create classes', resource: 'classes', action: 'create' },
    { name: 'classes.read', description: 'View classes', resource: 'classes', action: 'read' },
    { name: 'classes.update', description: 'Update classes', resource: 'classes', action: 'update' },
    { name: 'classes.delete', description: 'Delete classes', resource: 'classes', action: 'delete' },
    
    // Site permissions
    { name: 'sites.create', description: 'Create sites', resource: 'sites', action: 'create' },
    { name: 'sites.read', description: 'View sites', resource: 'sites', action: 'read' },
    { name: 'sites.update', description: 'Update sites', resource: 'sites', action: 'update' },
    { name: 'sites.delete', description: 'Delete sites', resource: 'sites', action: 'delete' },
    
    // Analytics permissions
    { name: 'analytics.read', description: 'View analytics', resource: 'analytics', action: 'read' },
    
    // Audit permissions
    { name: 'audit.read', description: 'View audit logs', resource: 'audit', action: 'read' },
    
    // Session permissions
    { name: 'sessions.read', description: 'View sessions', resource: 'sessions', action: 'read' },
    { name: 'sessions.read.own', description: 'View own sessions', resource: 'sessions', action: 'read' },
    
    // Network permissions
    { name: 'network.manage', description: 'Manage network devices', resource: 'network', action: 'manage' },
    
    // Tenant permissions
    { name: 'tenants.manage', description: 'Manage tenant settings', resource: 'tenants', action: 'manage' }
  ];

  for (const perm of permissions) {
    await Permission.findOneAndUpdate(
      { name: perm.name },
      perm,
      { upsert: true }
    );
  }
}
