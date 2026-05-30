/**
 * Centralized Policy Management
 * Enterprise multi-tenant policy management and distribution
 */

interface PolicyTemplate {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  category: 'education' | 'corporate' | 'guest' | 'restricted' | 'custom';
  mode: 'whitelist' | 'blacklist' | 'restricted' | 'full';
  whitelistUrls: string[];
  blacklistUrls: string[];
  categories: string[];
  bandwidthLimitMbps: number;
  timeRestrictions: {
    enabled: boolean;
    startTime?: string;
    endTime?: string;
    days?: string[];
  };
  contentFiltering: {
    enabled: boolean;
    blockedCategories: string[];
    allowedCategories: string[];
  };
  isGlobal: boolean;
  appliesTo: {
    sites?: string[];
    departments?: string[];
    roles?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

interface PolicyAssignment {
  id: string;
  policyId: string;
  targetId: string;
  targetType: 'user' | 'class' | 'site' | 'department';
  priority: number;
  overrides: {
    bandwidthLimitMbps?: number;
    timeRestrictions?: PolicyTemplate['timeRestrictions'];
  };
  createdAt: Date;
  updatedAt: Date;
}

class PolicyManager {
  private policyTemplates: Map<string, PolicyTemplate> = new Map();
  private policyAssignments: Map<string, PolicyAssignment> = new Map();

  /**
   * Create policy template
   */
  createPolicyTemplate(template: Omit<PolicyTemplate, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    
    const newTemplate: PolicyTemplate = {
      ...template,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.policyTemplates.set(id, newTemplate);
    return id;
  }

  /**
   * Get policy template
   */
  getPolicyTemplate(id: string): PolicyTemplate | null {
    return this.policyTemplates.get(id) || null;
  }

  /**
   * Update policy template
   */
  updatePolicyTemplate(id: string, updates: Partial<Omit<PolicyTemplate, 'id' | 'createdAt'>>): boolean {
    const template = this.policyTemplates.get(id);
    if (!template) return false;

    const updatedTemplate = {
      ...template,
      ...updates,
      updatedAt: new Date()
    };

    this.policyTemplates.set(id, updatedTemplate);
    return true;
  }

  /**
   * Delete policy template
   */
  deletePolicyTemplate(id: string): boolean {
    // Remove all assignments for this policy
    for (const [assignmentId, assignment] of this.policyAssignments) {
      if (assignment.policyId === id) {
        this.policyAssignments.delete(assignmentId);
      }
    }

    return this.policyTemplates.delete(id);
  }

  /**
   * List policy templates
   */
  listPolicyTemplates(filters?: {
    tenantId?: string;
    category?: string;
    isGlobal?: boolean;
  }): PolicyTemplate[] {
    const templates = Array.from(this.policyTemplates.values());

    return templates.filter(template => {
      if (filters?.tenantId && template.tenantId !== filters.tenantId) return false;
      if (filters?.category && template.category !== filters.category) return false;
      if (filters?.isGlobal !== undefined && template.isGlobal !== filters.isGlobal) return false;
      return true;
    });
  }

  /**
   * Duplicate policy template
   */
  duplicatePolicyTemplate(id: string, newName: string): string | null {
    const template = this.policyTemplates.get(id);
    if (!template) return null;

    const newTemplate = {
      ...template,
      id: undefined as any,
      name: newName,
      isGlobal: false,
      createdAt: undefined as any,
      updatedAt: undefined as any
    };

    return this.createPolicyTemplate(newTemplate);
  }

  /**
   * Assign policy to target
   */
  assignPolicy(assignment: Omit<PolicyAssignment, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    
    const newAssignment: PolicyAssignment = {
      ...assignment,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.policyAssignments.set(id, newAssignment);
    return id;
  }

  /**
   * Remove policy assignment
   */
  removePolicyAssignment(id: string): boolean {
    return this.policyAssignments.delete(id);
  }

  /**
   * Get policy assignments for target
   */
  getPolicyAssignments(targetId: string, targetType: PolicyAssignment['targetType']): PolicyAssignment[] {
    return Array.from(this.policyAssignments.values()).filter(
      assignment => assignment.targetId === targetId && assignment.targetType === targetType
    );
  }

  /**
   * Get effective policy for target
   */
  getEffectivePolicy(targetId: string, targetType: PolicyAssignment['targetType']): PolicyTemplate | null {
    const assignments = this.getPolicyAssignments(targetId, targetType);
    
    if (assignments.length === 0) {
      return null;
    }

    // Sort by priority (higher priority first)
    assignments.sort((a, b) => b.priority - a.priority);

    // Get the highest priority policy template
    const template = this.getPolicyTemplate(assignments[0].policyId);
    
    if (!template) return null;

    // Apply overrides if any
    if (assignments[0].overrides) {
      return {
        ...template,
        ...assignments[0].overrides
      };
    }

    return template;
  }

  /**
   * Apply policy to network devices
   */
  async applyPolicyToDevice(policyId: string, deviceId: string): Promise<boolean> {
    const template = this.getPolicyTemplate(policyId);
    if (!template) return false;

    // This would typically call the appropriate network integration
    // For now, return success
    return true;
  }

  /**
   * Revoke policy from network devices
   */
  async revokePolicyFromDevice(policyId: string, deviceId: string): Promise<boolean> {
    // This would typically call the appropriate network integration
    // For now, return success
    return true;
  }

  /**
   * Sync policy across all devices
   */
  async syncPolicyAcrossDevices(policyId: string): Promise<{
    success: number;
    failed: number;
  }> {
    const template = this.getPolicyTemplate(policyId);
    if (!template) return { success: 0, failed: 0 };

    // This would typically sync to all applicable network devices
    // For now, return mock values
    return { success: 1, failed: 0 };
  }

  /**
   * Get policy statistics
   */
  getPolicyStatistics(tenantId: string): {
    totalPolicies: number;
    globalPolicies: number;
    customPolicies: number;
    totalAssignments: number;
    policiesByCategory: Record<string, number>;
  } {
    const templates = this.listPolicyTemplates({ tenantId });
    const assignments = Array.from(this.policyAssignments.values());
    const policiesByCategory: Record<string, number> = {};

    for (const template of templates) {
      policiesByCategory[template.category] = (policiesByCategory[template.category] || 0) + 1;
    }

    return {
      totalPolicies: templates.length,
      globalPolicies: templates.filter(t => t.isGlobal).length,
      customPolicies: templates.filter(t => !t.isGlobal).length,
      totalAssignments: assignments.length,
      policiesByCategory
    };
  }

  /**
   * Validate policy configuration
   */
  validatePolicy(template: Omit<PolicyTemplate, 'id' | 'createdAt' | 'updatedAt'>): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!template.name || template.name.trim().length === 0) {
      errors.push('Policy name is required');
    }

    if (template.mode === 'whitelist' && template.whitelistUrls.length === 0) {
      errors.push('Whitelist mode requires at least one URL');
    }

    if (template.mode === 'blacklist' && template.blacklistUrls.length === 0) {
      errors.push('Blacklist mode requires at least one URL');
    }

    if (template.bandwidthLimitMbps < 0) {
      errors.push('Bandwidth limit must be non-negative');
    }

    if (template.timeRestrictions.enabled) {
      if (!template.timeRestrictions.startTime || !template.timeRestrictions.endTime) {
        errors.push('Time restrictions require start and end time');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Get policy compliance status
   */
  getPolicyComplianceStatus(policyId: string): {
    compliant: boolean;
    devices: {
      total: number;
      compliant: number;
      nonCompliant: number;
    };
    lastSync: Date;
  } {
    // This would typically check compliance across devices
    // For now, return mock values
    return {
      compliant: true,
      devices: {
        total: 0,
        compliant: 0,
        nonCompliant: 0
      },
      lastSync: new Date()
    };
  }

  /**
   * Bulk assign policy
   */
  bulkAssignPolicy(policyId: string, targets: {
    targetIds: string[];
    targetType: PolicyAssignment['targetType'];
    priority?: number;
  }): string[] {
    const assignmentIds: string[] = [];

    for (const targetId of targets.targetIds) {
      const assignmentId = this.assignPolicy({
        policyId,
        targetId,
        targetType: targets.targetType,
        priority: targets.priority || 0
      });
      assignmentIds.push(assignmentId);
    }

    return assignmentIds;
  }

  /**
   * Bulk remove policy assignments
   */
  bulkRemoveAssignments(targetIds: string[], targetType: PolicyAssignment['targetType']): number {
    let removed = 0;

    for (const targetId of targetIds) {
      const assignments = this.getPolicyAssignments(targetId, targetType);
      for (const assignment of assignments) {
        if (this.removePolicyAssignment(assignment.id)) {
          removed++;
        }
      }
    }

    return removed;
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `policy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clear all policies and assignments
   */
  clearPolicies(): void {
    this.policyTemplates.clear();
    this.policyAssignments.clear();
  }

  /**
   * Get total count
   */
  getTotalCount(): {
    templates: number;
    assignments: number;
  } {
    return {
      templates: this.policyTemplates.size,
      assignments: this.policyAssignments.size
    };
  }
}

// Singleton instance
let policyManagerInstance: PolicyManager | null = null;

/**
 * Get policy manager instance
 */
export function getPolicyManager(): PolicyManager {
  if (!policyManagerInstance) {
    policyManagerInstance = new PolicyManager();
  }
  return policyManagerInstance;
}

/**
 * Reset policy manager instance
 */
export function resetPolicyManager(): void {
  if (policyManagerInstance) {
    policyManagerInstance.clearPolicies();
    policyManagerInstance = null;
  }
}
