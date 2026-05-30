/**
 * Tenant-Specific Branding
 * Enterprise multi-tenant branding customization
 */

interface BrandingConfig {
  tenantId: string;
  organizationId: string;
  logo?: string;
  favicon?: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    success: string;
    warning: string;
    error: string;
  };
  typography: {
    fontFamily: string;
    fontSize: {
      base: string;
      heading: string;
      small: string;
    };
    fontWeight: {
      normal: number;
      medium: number;
      bold: number;
    };
  };
  layout: {
    sidebarWidth: number;
    headerHeight: number;
    borderRadius: number;
    spacing: {
      small: number;
      medium: number;
      large: number;
    };
  };
  customCSS?: string;
  customJS?: string;
  features: {
    glassmorphism: boolean;
    animations: boolean;
    darkMode: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

class BrandingManager {
  private brandingConfigs: Map<string, BrandingConfig> = new Map();

  /**
   * Create branding configuration
   */
  createBrandingConfig(config: Omit<BrandingConfig, 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    
    const newConfig: BrandingConfig = {
      ...config,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.brandingConfigs.set(id, newConfig);
    return id;
  }

  /**
   * Get branding configuration
   */
  getBrandingConfig(tenantId: string, organizationId: string): BrandingConfig | null {
    for (const config of this.brandingConfigs.values()) {
      if (config.tenantId === tenantId && config.organizationId === organizationId) {
        return config;
      }
    }
    return null;
  }

  /**
   * Update branding configuration
   */
  updateBrandingConfig(
    tenantId: string,
    organizationId: string,
    updates: Partial<Omit<BrandingConfig, 'tenantId' | 'organizationId' | 'createdAt'>>
  ): boolean {
    const config = this.getBrandingConfig(tenantId, organizationId);
    if (!config) return false;

    const updatedConfig = {
      ...config,
      ...updates,
      updatedAt: new Date()
    };

    this.brandingConfigs.set(config.id, updatedConfig);
    return true;
  }

  /**
   * Delete branding configuration
   */
  deleteBrandingConfig(tenantId: string, organizationId: string): boolean {
    const config = this.getBrandingConfig(tenantId, organizationId);
    if (!config) return false;

    return this.brandingConfigs.delete(config.id);
  }

  /**
   * Get default branding configuration
   */
  getDefaultBranding(): BrandingConfig {
    return {
      tenantId: 'default',
      organizationId: 'default',
      colors: {
        primary: '#667eea',
        secondary: '#764ba2',
        accent: '#f093fb',
        background: '#1a1a2e',
        text: '#ffffff',
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444'
      },
      typography: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: {
          base: '16px',
          heading: '24px',
          small: '14px'
        },
        fontWeight: {
          normal: 400,
          medium: 500,
          bold: 700
        }
      },
      layout: {
        sidebarWidth: 280,
        headerHeight: 64,
        borderRadius: 12,
        spacing: {
          small: 8,
          medium: 16,
          large: 24
        }
      },
      features: {
        glassmorphism: true,
        animations: true,
        darkMode: true
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Generate CSS variables from branding config
   */
  generateCSSVariables(config: BrandingConfig): string {
    return `
:root {
  --color-primary: ${config.colors.primary};
  --color-secondary: ${config.colors.secondary};
  --color-accent: ${config.colors.accent};
  --color-background: ${config.colors.background};
  --color-text: ${config.colors.text};
  --color-success: ${config.colors.success};
  --color-warning: ${config.colors.warning};
  --color-error: ${config.colors.error};
  
  --font-family: ${config.typography.fontFamily};
  --font-size-base: ${config.typography.fontSize.base};
  --font-size-heading: ${config.typography.fontSize.heading};
  --font-size-small: ${config.typography.fontSize.small};
  
  --font-weight-normal: ${config.typography.fontWeight.normal};
  --font-weight-medium: ${config.typography.fontWeight.medium};
  --font-weight-bold: ${config.typography.fontWeight.bold};
  
  --sidebar-width: ${config.layout.sidebarWidth}px;
  --header-height: ${config.layout.headerHeight}px;
  --border-radius: ${config.layout.borderRadius}px;
  
  --spacing-small: ${config.layout.spacing.small}px;
  --spacing-medium: ${config.layout.spacing.medium}px;
  --spacing-large: ${config.layout.spacing.large}px;
}
    `.trim();
  }

  /**
   * Generate custom CSS from branding config
   */
  generateCustomCSS(config: BrandingConfig): string {
    let css = '';

    // Add custom CSS if provided
    if (config.customCSS) {
      css += config.customCSS;
    }

    // Add feature-specific CSS
    if (config.features.glassmorphism) {
      css += `
.glass {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
      `;
    }

    return css;
  }

  /**
   * Upload logo
   */
  async uploadLogo(tenantId: string, organizationId: string, logoData: Buffer, mimeType: string): Promise<string> {
    // This would typically upload to cloud storage
    // For now, return a mock URL
    return `https://storage.edunet-enterprise.com/logos/${tenantId}/${organizationId}/logo.${mimeType.split('/')[1]}`;
  }

  /**
   * Upload favicon
   */
  async uploadFavicon(tenantId: string, organizationId: string, faviconData: Buffer, mimeType: string): Promise<string> {
    // This would typically upload to cloud storage
    // For now, return a mock URL
    return `https://storage.edunet-enterprise.com/favicons/${tenantId}/${organizationId}/favicon.${mimeType.split('/')[1]}`;
  }

  /**
   * Validate branding configuration
   */
  validateBrandingConfig(config: Partial<BrandingConfig>): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (config.colors) {
      if (!this.isValidColor(config.colors.primary)) {
        errors.push('Invalid primary color');
      }
      if (!this.isValidColor(config.colors.secondary)) {
        errors.push('Invalid secondary color');
      }
      if (!this.isValidColor(config.colors.accent)) {
        errors.push('Invalid accent color');
      }
      if (!this.isValidColor(config.colors.background)) {
        errors.push('Invalid background color');
      }
      if (!this.isValidColor(config.colors.text)) {
        errors.push('Invalid text color');
      }
    }

    if (config.layout) {
      if (config.layout.sidebarWidth < 200 || config.layout.sidebarWidth > 400) {
        errors.push('Sidebar width must be between 200 and 400');
      }
      if (config.layout.headerHeight < 50 || config.layout.headerHeight > 100) {
        errors.push('Header height must be between 50 and 100');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate color hex code
   */
  private isValidColor(color: string): boolean {
    return /^#[0-9A-F]{6}$/i.test(color);
  }

  /**
   * Reset branding to default
   */
  resetToDefault(tenantId: string, organizationId: string): boolean {
    const defaultConfig = this.getDefaultBranding();
    
    return this.updateBrandingConfig(tenantId, organizationId, {
      colors: defaultConfig.colors,
      typography: defaultConfig.typography,
      layout: defaultConfig.layout,
      features: defaultConfig.features,
      customCSS: undefined,
      customJS: undefined,
      logo: undefined,
      favicon: undefined
    });
  }

  /**
   * Export branding configuration
   */
  exportBrandingConfig(tenantId: string, organizationId: string): string | null {
    const config = this.getBrandingConfig(tenantId, organizationId);
    if (!config) return null;

    return JSON.stringify(config, null, 2);
  }

  /**
   * Import branding configuration
   */
  importBrandingConfig(configJson: string): string | null {
    try {
      const config = JSON.parse(configJson) as BrandingConfig;
      
      const validation = this.validateBrandingConfig(config);
      if (!validation.valid) {
        return null;
      }

      return this.createBrandingConfig({
        tenantId: config.tenantId,
        organizationId: config.organizationId,
        colors: config.colors,
        typography: config.typography,
        layout: config.layout,
        customCSS: config.customCSS,
        customJS: config.customJS,
        features: config.features,
        logo: config.logo,
        favicon: config.favicon
      });
    } catch (error) {
      console.error('Failed to import branding config:', error);
      return null;
    }
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `branding-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clear all branding configs
   */
  clearBrandingConfigs(): void {
    this.brandingConfigs.clear();
  }

  /**
   * Get total count
   */
  getTotalCount(): number {
    return this.brandingConfigs.size;
  }
}

// Singleton instance
let brandingManagerInstance: BrandingManager | null = null;

/**
 * Get branding manager instance
 */
export function getBrandingManager(): BrandingManager {
  if (!brandingManagerInstance) {
    brandingManagerInstance = new BrandingManager();
  }
  return brandingManagerInstance;
}

/**
 * Reset branding manager instance
 */
export function resetBrandingManager(): void {
  if (brandingManagerInstance) {
    brandingManagerInstance.clearBrandingConfigs();
    brandingManagerInstance = null;
  }
}
