/**
 * pfSense Integration
 * Enterprise firewall management and policy enforcement
 */

import axios, { AxiosInstance } from 'axios';
import { encryptApiKey, decryptApiKey } from '../security/encryption';

interface PfSenseConfig {
  url: string;
  apiKey: string;
  apiSecret: string;
  apiVersion?: string;
  timeout?: number;
}

interface FirewallRule {
  action: 'pass' | 'block';
  direction: 'in' | 'out';
  protocol: 'tcp' | 'udp' | 'any';
  source: string;
  destination: string;
  description: string;
  port?: string;
}

interface NetworkPolicy {
  userId: string;
  userIp: string;
  mode: 'whitelist' | 'blacklist';
  whitelistUrls: string[];
  blacklistUrls: string[];
  durationMinutes?: number;
}

class PfSenseIntegration {
  private client: AxiosInstance;
  private config: PfSenseConfig;

  constructor(config: PfSenseConfig) {
    this.config = config;
    
    this.client = axios.create({
      baseURL: config.url,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json'
      },
      auth: {
        username: config.apiKey,
        password: config.apiSecret
      }
    });
  }

  /**
   * Test connection to pfSense
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/api/v1/system/status');
      return response.status === 200;
    } catch (error) {
      console.error('pfSense connection test failed:', error);
      return false;
    }
  }

  /**
   * Get system information
   */
  async getSystemInfo(): Promise<any> {
    try {
      const response = await this.client.get('/api/v1/system/info');
      return response.data;
    } catch (error) {
      console.error('Failed to get system info:', error);
      throw error;
    }
  }

  /**
   * Add firewall rule
   */
  async addFirewallRule(rule: FirewallRule): Promise<string> {
    try {
      const response = await this.client.post('/api/v1/firewall/rule', rule);
      return response.data.id;
    } catch (error) {
      console.error('Failed to add firewall rule:', error);
      throw error;
    }
  }

  /**
   * Remove firewall rule
   */
  async removeFirewallRule(ruleId: string): Promise<void> {
    try {
      await this.client.delete(`/api/v1/firewall/rule/${ruleId}`);
    } catch (error) {
      console.error('Failed to remove firewall rule:', error);
      throw error;
    }
  }

  /**
   * Get all firewall rules
   */
  async getFirewallRules(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/v1/firewall/rules');
      return response.data;
    } catch (error) {
      console.error('Failed to get firewall rules:', error);
      throw error;
    }
  }

  /**
   * Get active sessions
   */
  async getActiveSessions(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/v1/firewall/states');
      return response.data;
    } catch (error) {
      console.error('Failed to get active sessions:', error);
      throw error;
    }
  }

  /**
   * Apply firewall configuration
   */
  async applyConfig(): Promise<void> {
    try {
      await this.client.post('/api/v1/firewall/apply', {});
    } catch (error) {
      console.error('Failed to apply firewall config:', error);
      throw error;
    }
  }

  /**
   * Convert EDUNET policy to pfSense rules
   */
  private convertPolicyToRules(policy: NetworkPolicy): FirewallRule[] {
    const rules: FirewallRule[] = [];
    
    if (policy.mode === 'whitelist') {
      // Whitelist mode: allow specific URLs, block everything else
      for (const url of policy.whitelistUrls) {
        rules.push({
          action: 'pass',
          direction: 'in',
          protocol: 'tcp',
          source: policy.userIp,
          destination: this.urlToDomain(url),
          description: `EDUNET whitelist: ${url}`
        });
      }
      
      // Block all other traffic
      rules.push({
        action: 'block',
        direction: 'in',
        protocol: 'any',
        source: policy.userIp,
        destination: 'any',
        description: 'EDUNET default block'
      });
    }
    
    if (policy.mode === 'blacklist') {
      // Blacklist mode: allow everything, block specific URLs
      rules.push({
        action: 'pass',
        direction: 'in',
        protocol: 'any',
        source: policy.userIp,
        destination: 'any',
        description: 'EDUNET default pass'
      });
      
      for (const url of policy.blacklistUrls) {
        rules.push({
          action: 'block',
          direction: 'in',
          protocol: 'tcp',
          source: policy.userIp,
          destination: this.urlToDomain(url),
          description: `EDUNET blacklist: ${url}`
        });
      }
    }
    
    return rules;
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
   * Clear existing EDUNET rules for user
   */
  private async clearExistingRules(userId: string): Promise<void> {
    try {
      const rules = await this.getFirewallRules();
      const userRules = rules.filter(rule => 
        rule.description && rule.description.includes(`EDUNET: ${userId}`)
      );
      
      for (const rule of userRules) {
        await this.removeFirewallRule(rule.id);
      }
    } catch (error) {
      console.error('Failed to clear existing rules:', error);
      throw error;
    }
  }

  /**
   * Apply network policy
   */
  async applyPolicy(policy: NetworkPolicy): Promise<void> {
    try {
      // Clear existing rules
      await this.clearExistingRules(policy.userId);
      
      // Convert policy to rules
      const rules = this.convertPolicyToRules(policy);
      
      // Add new rules
      for (const rule of rules) {
        await this.addFirewallRule(rule);
      }
      
      // Apply configuration
      await this.applyConfig();
    } catch (error) {
      console.error('Failed to apply policy:', error);
      throw error;
    }
  }

  /**
   * Remove policy (clear all user rules)
   */
  async removePolicy(userId: string): Promise<void> {
    try {
      await this.clearExistingRules(userId);
      await this.applyConfig();
    } catch (error) {
      console.error('Failed to remove policy:', error);
      throw error;
    }
  }

  /**
   * Get traffic statistics
   */
  async getTrafficStatistics(): Promise<any> {
    try {
      const response = await this.client.get('/api/v1/interfaces/traffic');
      return response.data;
    } catch (error) {
      console.error('Failed to get traffic statistics:', error);
      throw error;
    }
  }

  /**
   * Get interface information
   */
  async getInterfaces(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/v1/interfaces');
      return response.data;
    } catch (error) {
      console.error('Failed to get interfaces:', error);
      throw error;
    }
  }

  /**
   * Get DHCP leases
   */
  async getDhcpLeases(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/v1/services/dhcpd/leases');
      return response.data;
    } catch (error) {
      console.error('Failed to get DHCP leases:', error);
      throw error;
    }
  }

  /**
   * Block IP address
   */
  async blockIP(ipAddress: string, reason: string): Promise<void> {
    try {
      await this.client.post('/api/v1/firewall/block', {
        ipAddress,
        reason
      });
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
      await this.client.delete(`/api/v1/firewall/block/${ipAddress}`);
    } catch (error) {
      console.error('Failed to unblock IP:', error);
      throw error;
    }
  }

  /**
   * Get blocked IPs
   */
  async getBlockedIPs(): Promise<string[]> {
    try {
      const response = await this.client.get('/api/v1/firewall/blocks');
      return response.data;
    } catch (error) {
      console.error('Failed to get blocked IPs:', error);
      throw error;
    }
  }

  /**
   * Sync configuration
   */
  async syncConfig(): Promise<void> {
    try {
      await this.client.post('/api/v1/system/sync', {});
    } catch (error) {
      console.error('Failed to sync config:', error);
      throw error;
    }
  }

  /**
   * Get system logs
   */
  async getSystemLogs(options?: {
    filter?: string;
    limit?: number;
  }): Promise<any[]> {
    try {
      const params: any = {};
      if (options?.filter) params.filter = options.filter;
      if (options?.limit) params.limit = options.limit;
      
      const response = await this.client.get('/api/v1/system/logs', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get system logs:', error);
      throw error;
    }
  }

  /**
   * Get firewall logs
   */
  async getFirewallLogs(options?: {
    filter?: string;
    limit?: number;
  }): Promise<any[]> {
    try {
      const params: any = {};
      if (options?.filter) params.filter = options.filter;
      if (options?.limit) params.limit = options.limit;
      
      const response = await this.client.get('/api/v1/firewall/logs', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get firewall logs:', error);
      throw error;
    }
  }
}

/**
 * Create pfSense integration instance
 */
export function createPfSenseIntegration(config: PfSenseConfig): PfSenseIntegration {
  return new PfSenseIntegration(config);
}

/**
 * Store encrypted pfSense configuration
 */
export async function storePfSenseConfig(
  deviceId: string,
  config: PfSenseConfig
): Promise<void> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  await NetworkDevice.findByIdAndUpdate(deviceId, {
    config: {
      ...config,
      apiKey: encryptApiKey(config.apiKey),
      apiSecret: encryptApiKey(config.apiSecret)
    }
  });
}

/**
 * Retrieve and decrypt pfSense configuration
 */
export async function getPfSenseConfig(deviceId: string): Promise<PfSenseConfig> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  const device = await NetworkDevice.findById(deviceId);
  
  if (!device || device.type !== 'pfSense') {
    throw new Error('Device not found or not a pfSense device');
  }
  
  return {
    url: device.config.url,
    apiKey: decryptApiKey(device.config.apiKey),
    apiSecret: decryptApiKey(device.config.apiSecret),
    apiVersion: device.config.apiVersion,
    timeout: device.config.timeout
  };
}
