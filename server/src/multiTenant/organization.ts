/**
 * Organization Management
 * Enterprise multi-tenant organization management
 */

interface Organization {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  domain?: string;
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  subscriptionTier: 'free' | 'basic' | 'premium' | 'enterprise';
  maxUsers: number;
  maxSites: number;
  maxPolicies: number;
  features: {
    customBranding: boolean;
    advancedAnalytics: boolean;
    prioritySupport: boolean;
    apiAccess: boolean;
    ssoIntegration: boolean;
    customIntegrations: boolean;
  };
  billing: {
    planId: string;
    status: 'active' | 'past_due' | 'canceled' | 'unpaid';
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
  };
  settings: {
    allowSelfRegistration: boolean;
    requireEmailVerification: boolean;
    defaultUserRole: string;
    sessionTimeoutMinutes: number;
    mfaRequired: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

class OrganizationManager {
  private organizations: Map<string, Organization> = new Map();

  /**
   * Create organization
   */
  createOrganization(org: Omit<Organization, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    const slug = this.generateSlug(org.name);
    
    const newOrganization: Organization = {
      ...org,
      id,
      slug,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.organizations.set(id, newOrganization);
    return id;
  }

  /**
   * Get organization
   */
  getOrganization(id: string): Organization | null {
    return this.organizations.get(id) || null;
  }

  /**
   * Get organization by slug
   */
  getOrganizationBySlug(slug: string): Organization | null {
    for (const org of this.organizations.values()) {
      if (org.slug === slug) {
        return org;
      }
    }
    return null;
  }

  /**
   * Update organization
   */
  updateOrganization(id: string, updates: Partial<Omit<Organization, 'id' | 'createdAt'>>): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    const updatedOrganization = {
      ...organization,
      ...updates,
      updatedAt: new Date()
    };

    this.organizations.set(id, updatedOrganization);
    return true;
  }

  /**
   * Delete organization
   */
  deleteOrganization(id: string): boolean {
    return this.organizations.delete(id);
  }

  /**
   * List organizations
   */
  listOrganizations(filters?: {
    tenantId?: string;
    subscriptionTier?: string;
    billingStatus?: string;
  }): Organization[] {
    const organizations = Array.from(this.organizations.values());

    return organizations.filter(org => {
      if (filters?.tenantId && org.tenantId !== filters.tenantId) return false;
      if (filters?.subscriptionTier && org.subscriptionTier !== filters.subscriptionTier) return false;
      if (filters?.billingStatus && org.billing.status !== filters.billingStatus) return false;
      return true;
    });
  }

  /**
   * Update organization branding
   */
  updateBranding(id: string, branding: {
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
  }): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    organization.logo = branding.logo;
    organization.primaryColor = branding.primaryColor;
    organization.secondaryColor = branding.secondaryColor;
    organization.updatedAt = new Date();

    this.organizations.set(id, organization);
    return true;
  }

  /**
   * Update subscription tier
   */
  updateSubscriptionTier(id: string, tier: Organization['subscriptionTier']): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    const tierLimits = {
      free: { maxUsers: 10, maxSites: 1, maxPolicies: 5 },
      basic: { maxUsers: 50, maxSites: 5, maxPolicies: 25 },
      premium: { maxUsers: 200, maxSites: 20, maxPolicies: 100 },
      enterprise: { maxUsers: -1, maxSites: -1, maxPolicies: -1 }
    };

    const limits = tierLimits[tier];
    organization.subscriptionTier = tier;
    organization.maxUsers = limits.maxUsers;
    organization.maxSites = limits.maxSites;
    organization.maxPolicies = limits.maxPolicies;
    organization.updatedAt = new Date();

    this.organizations.set(id, organization);
    return true;
  }

  /**
   * Check if organization can add user
   */
  canAddUser(id: string): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    if (organization.maxUsers === -1) return true; // Unlimited

    const currentUsers = this.getUserCount(id);
    return currentUsers < organization.maxUsers;
  }

  /**
   * Check if organization can add site
   */
  canAddSite(id: string): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    if (organization.maxSites === -1) return true; // Unlimited

    const currentSites = this.getSiteCount(id);
    return currentSites < organization.maxSites;
  }

  /**
   * Check if organization can add policy
   */
  canAddPolicy(id: string): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    if (organization.maxPolicies === -1) return true; // Unlimited

    const currentPolicies = this.getPolicyCount(id);
    return currentPolicies < organization.maxPolicies;
  }

  /**
   * Get user count for organization
   */
  getUserCount(id: string): number {
    // This would typically query the database
    // For now, return a mock value
    return 0;
  }

  /**
   * Get site count for organization
   */
  getSiteCount(id: string): number {
    // This would typically query the database
    // For now, return a mock value
    return 0;
  }

  /**
   * Get policy count for organization
   */
  getPolicyCount(id: string): number {
    // This would typically query the database
    // For now, return a mock value
    return 0;
  }

  /**
   * Update organization settings
   */
  updateSettings(id: string, settings: Partial<Organization['settings']>): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    organization.settings = {
      ...organization.settings,
      ...settings
    };
    organization.updatedAt = new Date();

    this.organizations.set(id, organization);
    return true;
  }

  /**
   * Update billing status
   */
  updateBillingStatus(id: string, status: Organization['billing']['status']): boolean {
    const organization = this.organizations.get(id);
    if (!organization) return false;

    organization.billing.status = status;
    organization.updatedAt = new Date();

    this.organizations.set(id, organization);
    return true;
  }

  /**
   * Get organization statistics
   */
  getStatistics(id: string): {
    totalUsers: number;
    totalSites: number;
    totalPolicies: number;
    totalRequests: number;
    totalSessions: number;
    bandwidthUsage: number;
  } {
    // This would typically query the database
    // For now, return mock values
    return {
      totalUsers: 0,
      totalSites: 0,
      totalPolicies: 0,
      totalRequests: 0,
      totalSessions: 0,
      bandwidthUsage: 0
    };
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `org-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate URL-friendly slug
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  /**
   * Clear all organizations
   */
  clearOrganizations(): void {
    this.organizations.clear();
  }

  /**
   * Get total organizations count
   */
  getTotalCount(): number {
    return this.organizations.size;
  }
}

// Singleton instance
let organizationManagerInstance: OrganizationManager | null = null;

/**
 * Get organization manager instance
 */
export function getOrganizationManager(): OrganizationManager {
  if (!organizationManagerInstance) {
    organizationManagerInstance = new OrganizationManager();
  }
  return organizationManagerInstance;
}

/**
 * Reset organization manager instance
 */
export function resetOrganizationManager(): void {
  if (organizationManagerInstance) {
    organizationManagerInstance.clearOrganizations();
    organizationManagerInstance = null;
  }
}
