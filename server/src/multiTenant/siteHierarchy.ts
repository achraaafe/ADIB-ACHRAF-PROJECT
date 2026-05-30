/**
 * Site/Location Hierarchy Management
 * Enterprise multi-tenant site and location hierarchy management
 */

interface Site {
  id: string;
  tenantId: string;
  organizationId: string;
  parentSiteId?: string;
  name: string;
  code: string;
  type: 'headquarters' | 'branch' | 'satellite' | 'remote';
  address: {
    street?: string;
    city: string;
    state?: string;
    country: string;
    postalCode?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  contact: {
    phone?: string;
    email?: string;
    manager?: string;
  };
  networkConfig: {
    subnet: string;
    gateway: string;
    dns: string[];
    vlanConfig?: {
      defaultVlan: number;
      guestVlan: number;
      staffVlan: number;
    };
  };
  capacity: {
    maxUsers: number;
    maxBandwidthMbps: number;
  };
  status: 'active' | 'inactive' | 'maintenance';
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

class SiteHierarchyManager {
  private sites: Map<string, Site> = new Map();

  /**
   * Create site
   */
  createSite(site: Omit<Site, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    const code = this.generateCode(site.name);
    
    const newSite: Site = {
      ...site,
      id,
      code,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.sites.set(id, newSite);
    return id;
  }

  /**
   * Get site
   */
  getSite(id: string): Site | null {
    return this.sites.get(id) || null;
  }

  /**
   * Get site by code
   */
  getSiteByCode(code: string, organizationId: string): Site | null {
    for (const site of this.sites.values()) {
      if (site.code === code && site.organizationId === organizationId) {
        return site;
      }
    }
    return null;
  }

  /**
   * Update site
   */
  updateSite(id: string, updates: Partial<Omit<Site, 'id' | 'createdAt'>>): boolean {
    const site = this.sites.get(id);
    if (!site) return false;

    const updatedSite = {
      ...site,
      ...updates,
      updatedAt: new Date()
    };

    this.sites.set(id, updatedSite);
    return true;
  }

  /**
   * Delete site
   */
  deleteSite(id: string): boolean {
    return this.sites.delete(id);
  }

  /**
   * List sites
   */
  listSites(filters?: {
    tenantId?: string;
    organizationId?: string;
    parentSiteId?: string;
    type?: string;
    status?: string;
  }): Site[] {
    const sites = Array.from(this.sites.values());

    return sites.filter(site => {
      if (filters?.tenantId && site.tenantId !== filters.tenantId) return false;
      if (filters?.organizationId && site.organizationId !== filters.organizationId) return false;
      if (filters?.parentSiteId && site.parentSiteId !== filters.parentSiteId) return false;
      if (filters?.type && site.type !== filters.type) return false;
      if (filters?.status && site.status !== filters.status) return false;
      return true;
    });
  }

  /**
   * Get site hierarchy tree
   */
  getSiteHierarchy(organizationId: string): {
    site: Site;
    children: Site[];
  }[] {
    const allSites = this.listSites({ organizationId });
    const rootSites = allSites.filter(s => !s.parentSiteId);
    
    return rootSites.map(site => ({
      site,
      children: this.getSiteChildren(site.id, allSites)
    }));
  }

  /**
   * Get site children recursively
   */
  private getSiteChildren(parentId: string, allSites: Site[]): Site[] {
    const children = allSites.filter(s => s.parentSiteId === parentId);
    return children.map(child => ({
      ...child,
      children: this.getSiteChildren(child.id, allSites)
    })) as any;
  }

  /**
   * Get site path (from root to site)
   */
  getSitePath(siteId: string): Site[] {
    const path: Site[] = [];
    let currentSite = this.getSite(siteId);

    while (currentSite) {
      path.unshift(currentSite);
      if (currentSite.parentSiteId) {
        currentSite = this.getSite(currentSite.parentSiteId);
      } else {
        currentSite = null;
      }
    }

    return path;
  }

  /**
   * Get all descendant sites
   */
  getDescendantSites(siteId: string): Site[] {
    const descendants: Site[] = [];
    const allSites = Array.from(this.sites.values());
    
    const collectDescendants = (parentId: string) => {
      const children = allSites.filter(s => s.parentSiteId === parentId);
      for (const child of children) {
        descendants.push(child);
        collectDescendants(child.id);
      }
    };

    collectDescendants(siteId);
    return descendants;
  }

  /**
   * Move site to new parent
   */
  moveSite(siteId: string, newParentId: string | null): boolean {
    const site = this.sites.get(siteId);
    if (!site) return false;

    // Check for circular reference
    if (newParentId) {
      const descendants = this.getDescendantSites(siteId);
      if (descendants.some(s => s.id === newParentId)) {
        return false; // Cannot move site to its own descendant
      }
    }

    site.parentSiteId = newParentId || undefined;
    site.updatedAt = new Date();

    this.sites.set(siteId, site);
    return true;
  }

  /**
   * Update site network configuration
   */
  updateNetworkConfig(id: string, config: Partial<Site['networkConfig']>): boolean {
    const site = this.sites.get(id);
    if (!site) return false;

    site.networkConfig = {
      ...site.networkConfig,
      ...config
    };
    site.updatedAt = new Date();

    this.sites.set(id, site);
    return true;
  }

  /**
   * Update site capacity
   */
  updateCapacity(id: string, capacity: Partial<Site['capacity']>): boolean {
    const site = this.sites.get(id);
    if (!site) return false;

    site.capacity = {
      ...site.capacity,
      ...capacity
    };
    site.updatedAt = new Date();

    this.sites.set(id, site);
    return true;
  }

  /**
   * Update site status
   */
  updateStatus(id: string, status: Site['status']): boolean {
    const site = this.sites.get(id);
    if (!site) return false;

    site.status = status;
    site.updatedAt = new Date();

    this.sites.set(id, site);
    return true;
  }

  /**
   * Get site statistics
   */
  getSiteStatistics(id: string): {
    totalUsers: number;
    activeUsers: number;
    totalPolicies: number;
    activeSessions: number;
    bandwidthUsage: number;
    deviceCount: number;
  } {
    // This would typically query the database
    // For now, return mock values
    return {
      totalUsers: 0,
      activeUsers: 0,
      totalPolicies: 0,
      activeSessions: 0,
      bandwidthUsage: 0,
      deviceCount: 0
    };
  }

  /**
   * Get organization site statistics
   */
  getOrganizationStatistics(organizationId: string): {
    totalSites: number;
    activeSites: number;
    totalUsers: number;
    totalBandwidth: number;
    sitesByType: Record<string, number>;
  } {
    const sites = this.listSites({ organizationId });
    const sitesByType: Record<string, number> = {};

    for (const site of sites) {
      sitesByType[site.type] = (sitesByType[site.type] || 0) + 1;
    }

    return {
      totalSites: sites.length,
      activeSites: sites.filter(s => s.status === 'active').length,
      totalUsers: 0,
      totalBandwidth: 0,
      sitesByType
    };
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `site-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate site code
   */
  private generateCode(name: string): string {
    return name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .substring(0, 10);
  }

  /**
   * Clear all sites
   */
  clearSites(): void {
    this.sites.clear();
  }

  /**
   * Get total sites count
   */
  getTotalCount(): number {
    return this.sites.size;
  }
}

// Singleton instance
let siteHierarchyManagerInstance: SiteHierarchyManager | null = null;

/**
 * Get site hierarchy manager instance
 */
export function getSiteHierarchyManager(): SiteHierarchyManager {
  if (!siteHierarchyManagerInstance) {
    siteHierarchyManagerInstance = new SiteHierarchyManager();
  }
  return siteHierarchyManagerInstance;
}

/**
 * Reset site hierarchy manager instance
 */
export function resetSiteHierarchyManager(): void {
  if (siteHierarchyManagerInstance) {
    siteHierarchyManagerInstance.clearSites();
    siteHierarchyManagerInstance = null;
  }
}
