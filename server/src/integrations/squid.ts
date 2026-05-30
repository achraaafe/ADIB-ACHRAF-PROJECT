/**
 * Squid Proxy Integration
 * Enterprise proxy server management and access control
 */

import axios, { AxiosInstance } from 'axios';
import { encryptApiKey, decryptApiKey } from '../security/encryption';

interface SquidConfig {
  url: string;
  apiKey: string;
  port?: number;
  timeout?: number;
}

interface ACLRule {
  type: 'allow' | 'deny';
  src: string;
  dst: string;
  comment?: string;
}

interface NetworkPolicy {
  userId: string;
  userIp: string;
  mode: 'whitelist' | 'blacklist';
  whitelistUrls: string[];
  blacklistUrls: string[];
  durationMinutes?: number;
}

class SquidIntegration {
  private client: AxiosInstance;
  private config: SquidConfig;

  constructor(config: SquidConfig) {
    this.config = config;
    
    this.client = axios.create({
      baseURL: config.url,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Test connection to Squid
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/api/v1/status');
      return response.status === 200;
    } catch (error) {
      console.error('Squid connection test failed:', error);
      return false;
    }
  }

  /**
   * Get Squid status
   */
  async getStatus(): Promise<any> {
    try {
      const response = await this.client.get('/api/v1/status');
      return response.data;
    } catch (error) {
      console.error('Failed to get Squid status:', error);
      throw error;
    }
  }

  /**
   * Get ACL configuration
   */
  async getACLConfig(): Promise<string> {
    try {
      const response = await this.client.get('/api/v1/acl');
      return response.data.content;
    } catch (error) {
      console.error('Failed to get ACL config:', error);
      throw error;
    }
  }

  /**
   * Update ACL configuration
   */
  async updateACLConfig(content: string): Promise<void> {
    try {
      await this.client.post('/api/v1/acl', { content });
    } catch (error) {
      console.error('Failed to update ACL config:', error);
      throw error;
    }
  }

  /**
   * Reload Squid configuration
   */
  async reloadConfig(): Promise<void> {
    try {
      await this.client.post('/api/v1/reload', {});
    } catch (error) {
      console.error('Failed to reload Squid config:', error);
      throw error;
    }
  }

  /**
   * Convert EDUNET policy to Squid ACL
   */
  private convertPolicyToACL(policy: NetworkPolicy): string {
    let aclContent = `# EDUNET ACL for user ${policy.userId}\n`;
    aclContent += `# Generated at ${new Date().toISOString()}\n\n`;
    
    if (policy.mode === 'whitelist') {
      aclContent += '# Whitelist mode\n';
      aclContent += `acl edunet_user_${policy.userId} src ${policy.userIp}\n`;
      
      for (const url of policy.whitelistUrls) {
        const domain = this.urlToDomain(url);
        aclContent += `acl whitelist_${policy.userId} dstdomain ${domain}\n`;
      }
      
      aclContent += `http_access allow whitelist_${policy.userId}\n`;
      aclContent += `http_access deny edunet_user_${policy.userId}\n`;
    }
    
    if (policy.mode === 'blacklist') {
      aclContent += '# Blacklist mode\n';
      aclContent += `acl edunet_user_${policy.userId} src ${policy.userIp}\n`;
      aclContent += `http_access allow edunet_user_${policy.userId}\n`;
      
      for (const url of policy.blacklistUrls) {
        const domain = this.urlToDomain(url);
        aclContent += `acl blacklist_${policy.userId} dstdomain ${domain}\n`;
        aclContent += `http_access deny blacklist_${policy.userId}\n`;
      }
    }
    
    return aclContent;
  }

  /**
   * Convert URL to domain
   */
  private urlToDomain(url: string): string {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname;
    } catch (error) {
      return url;
    }
  }

  /**
   * Clear existing EDUNET ACL for user
   */
  private async clearExistingACL(userId: string): Promise<void> {
    try {
      const currentACL = await this.getACLConfig();
      const lines = currentACL.split('\n');
      const filteredLines = lines.filter(line => 
        !line.includes(`EDUNET ACL for user ${userId}`) &&
        !line.includes(`edunet_user_${userId}`) &&
        !line.includes(`whitelist_${userId}`) &&
        !line.includes(`blacklist_${userId}`)
      );
      
      await this.updateACLConfig(filteredLines.join('\n'));
    } catch (error) {
      console.error('Failed to clear existing ACL:', error);
      throw error;
    }
  }

  /**
   * Apply network policy
   */
  async applyPolicy(policy: NetworkPolicy): Promise<void> {
    try {
      // Clear existing ACL
      await this.clearExistingACL(policy.userId);
      
      // Convert policy to ACL
      const aclContent = this.convertPolicyToACL(policy);
      
      // Append new ACL
      const currentACL = await this.getACLConfig();
      await this.updateACLConfig(currentACL + '\n' + aclContent);
      
      // Reload configuration
      await this.reloadConfig();
    } catch (error) {
      console.error('Failed to apply policy:', error);
      throw error;
    }
  }

  /**
   * Remove policy
   */
  async removePolicy(userId: string): Promise<void> {
    try {
      await this.clearExistingACL(userId);
      await this.reloadConfig();
    } catch (error) {
      console.error('Failed to remove policy:', error);
      throw error;
    }
  }

  /**
   * Get access logs
   */
  async getAccessLogs(options?: {
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<any[]> {
    try {
      const params: any = {};
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      if (options?.limit) params.limit = options.limit;
      
      const response = await this.client.get('/api/v1/logs/access', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get access logs:', error);
      throw error;
    }
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<any> {
    try {
      const response = await this.client.get('/api/v1/cache/stats');
      return response.data;
    } catch (error) {
      console.error('Failed to get cache stats:', error);
      throw error;
    }
  }

  /**
   * Clear cache
   */
  async clearCache(): Promise<void> {
    try {
      await this.client.post('/api/v1/cache/clear', {});
    } catch (error) {
      console.error('Failed to clear cache:', error);
      throw error;
    }
  }

  /**
   * Get active connections
   */
  async getActiveConnections(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/v1/connections');
      return response.data;
    } catch (error) {
      console.error('Failed to get active connections:', error);
      throw error;
    }
  }

  /**
   * Block IP address
   */
  async blockIP(ipAddress: string, reason: string): Promise<void> {
    try {
      const currentACL = await this.getACLConfig();
      const blockACL = `\n# EDUNET block: ${reason}\nacl blocked_${ipAddress.replace(/\./g, '_')} src ${ipAddress}\nhttp_access deny blocked_${ipAddress.replace(/\./g, '_')}\n`;
      
      await this.updateACLConfig(currentACL + blockACL);
      await this.reloadConfig();
    } catch (error) {
      console.error('Failed to block IP:', error);
      throw error;
    }
  }

  /**
   * Unblock IP address
   */
  async unblockIP(ipAddress: string): Promise<void> {
    try {
      const currentACL = await this.getACLConfig();
      const lines = currentACL.split('\n');
      const filteredLines = lines.filter(line => 
        !line.includes(`blocked_${ipAddress.replace(/\./g, '_')}`)
      );
      
      await this.updateACLConfig(filteredLines.join('\n'));
      await this.reloadConfig();
    } catch (error) {
      console.error('Failed to unblock IP:', error);
      throw error;
    }
  }

  /**
   * Get bandwidth usage
   */
  async getBandwidthUsage(options?: {
    startDate?: Date;
    endDate?: Date;
  }): Promise<any> {
    try {
      const params: any = {};
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      
      const response = await this.client.get('/api/v1/bandwidth', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get bandwidth usage:', error);
      throw error;
    }
  }

  /**
   * Get top websites
   */
  async getTopWebsites(options?: {
    limit?: number;
    startDate?: Date;
    endDate?: Date;
  }): Promise<any[]> {
    try {
      const params: any = {};
      if (options?.limit) params.limit = options.limit;
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      
      const response = await this.client.get('/api/v1/analytics/top-websites', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get top websites:', error);
      throw error;
    }
  }

  /**
   * Get user activity
   */
  async getUserActivity(userId: string, options?: {
    startDate?: Date;
    endDate?: Date;
  }): Promise<any> {
    try {
      const params: any = { userId };
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      
      const response = await this.client.get('/api/v1/analytics/user-activity', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get user activity:', error);
      throw error;
    }
  }
}

/**
 * Create Squid integration instance
 */
export function createSquidIntegration(config: SquidConfig): SquidIntegration {
  return new SquidIntegration(config);
}

/**
 * Store encrypted Squid configuration
 */
export async function storeSquidConfig(
  deviceId: string,
  config: SquidConfig
): Promise<void> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  await NetworkDevice.findByIdAndUpdate(deviceId, {
    config: {
      ...config,
      apiKey: encryptApiKey(config.apiKey)
    }
  });
}

/**
 * Retrieve and decrypt Squid configuration
 */
export async function getSquidConfig(deviceId: string): Promise<SquidConfig> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  const device = await NetworkDevice.findById(deviceId);
  
  if (!device || device.type !== 'squid') {
    throw new Error('Device not found or not a Squid device');
  }
  
  return {
    url: device.config.url,
    apiKey: decryptApiKey(device.config.apiKey),
    port: device.config.port,
    timeout: device.config.timeout
  };
}
