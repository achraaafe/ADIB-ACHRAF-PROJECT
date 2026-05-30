/**
 * MikroTik RouterOS Integration
 * Enterprise router and wireless management
 */

import { RouterOSAPI } from 'routeros-api';
import { encryptApiKey, decryptApiKey } from '../security/encryption';

interface MikroTikConfig {
  host: string;
  username: string;
  password: string;
  port?: number;
  timeout?: number;
}

interface FirewallRule {
  chain: string;
  srcAddress: string;
  dstAddress: string;
  action: string;
  protocol?: string;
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

class MikroTikIntegration {
  private api: RouterOSAPI;
  private config: MikroTikConfig;
  private connected: boolean = false;

  constructor(config: MikroTikConfig) {
    this.config = config;
    
    this.api = new RouterOSAPI({
      host: config.host,
      user: config.username,
      password: config.password,
      port: config.port || 8728,
      timeout: config.timeout || 30000
    });
  }

  /**
   * Connect to MikroTik
   */
  async connect(): Promise<void> {
    try {
      await this.api.connect();
      this.connected = true;
    } catch (error) {
      console.error('Failed to connect to MikroTik:', error);
      throw error;
    }
  }

  /**
   * Disconnect from MikroTik
   */
  async disconnect(): Promise<void> {
    try {
      if (this.connected) {
        await this.api.close();
        this.connected = false;
      }
    } catch (error) {
      console.error('Failed to disconnect from MikroTik:', error);
      throw error;
    }
  }

  /**
   * Test connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.connect();
      const response = await this.api.write('/system/resource/print');
      await this.disconnect();
      return true;
    } catch (error) {
      console.error('MikroTik connection test failed:', error);
      return false;
    }
  }

  /**
   * Get system information
   */
  async getSystemInfo(): Promise<any> {
    try {
      if (!this.connected) await this.connect();
      const response = await this.api.write('/system/resource/print');
      return response[0];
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
      if (!this.connected) await this.connect();
      const response = await this.api.write('/ip/firewall/filter/add', rule);
      return response[0]?.['ret'] || 'success';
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
      if (!this.connected) await this.connect();
      await this.api.write('/ip/firewall/filter/remove', { '.id': ruleId });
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
      if (!this.connected) await this.connect();
      const response = await this.api.write('/ip/firewall/filter/print');
      return response;
    } catch (error) {
      console.error('Failed to get firewall rules:', error);
      throw error;
    }
  }

  /**
   * Get active connections
   */
  async getActiveConnections(): Promise<any[]> {
    try {
      if (!this.connected) await this.connect();
      const response = await this.api.write('/ip/firewall/connections/print');
      return response;
    } catch (error) {
      console.error('Failed to get active connections:', error);
      throw error;
    }
  }

  /**
   * Convert EDUNET policy to MikroTik rules
   */
  private convertPolicyToRules(policy: NetworkPolicy): FirewallRule[] {
    const rules: FirewallRule[] = [];
    
    if (policy.mode === 'whitelist') {
      // Whitelist mode
      for (const url of policy.whitelistUrls) {
        rules.push({
          chain: 'forward',
          srcAddress: policy.userIp,
          dstAddress: this.urlToDomain(url),
          action: 'accept',
          protocol: 'tcp',
          comment: `EDUNET whitelist: ${url}`
        });
      }
      
      // Block all other
      rules.push({
        chain: 'forward',
        srcAddress: policy.userIp,
        dstAddress: '0.0.0.0/0',
        action: 'drop',
        comment: 'EDUNET default block'
      });
    }
    
    if (policy.mode === 'blacklist') {
      // Allow all
      rules.push({
        chain: 'forward',
        srcAddress: policy.userIp,
        dstAddress: '0.0.0.0/0',
        action: 'accept',
        comment: 'EDUNET default pass'
      });
      
      // Block specific
      for (const url of policy.blacklistUrls) {
        rules.push({
          chain: 'forward',
          srcAddress: policy.userIp,
          dstAddress: this.urlToDomain(url),
          action: 'drop',
          protocol: 'tcp',
          comment: `EDUNET blacklist: ${url}`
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
        rule.comment && rule.comment.includes(`EDUNET: ${userId}`)
      );
      
      for (const rule of userRules) {
        await this.removeFirewallRule(rule['.id']);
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
      await this.clearExistingRules(userId);
    } catch (error) {
      console.error('Failed to remove policy:', error);
      throw error;
    }
  }

  /**
   * Get interface information
   */
  async getInterfaces(): Promise<any[]> {
    try {
      if (!this.connected) await this.connect();
      const response = await this.api.write('/interface/print');
      return response;
    } catch (error) {
      console.error('Failed to get interfaces:', error);
      throw error;
    }
  }

  /**
   * Get IP addresses
   */
  async getIPAddresses(): Promise<any[]> {
    try {
      if (!this.connected) await this.connect();
      const response = await this.api.write('/ip/address/print');
      return response;
    } catch (error) {
      console.error('Failed to get IP addresses:', error);
      throw error;
    }
  }

  /**
   * Get DHCP leases
   */
  async getDhcpLeases(): Promise<any[]> {
    try {
      if (!this.connected) await this.connect();
      const response = await this.api.write('/ip/dhcp-server/lease/print');
      return response;
    } catch (error) {
      console.error('Failed to get DHCP leases:', error);
      throw error;
    }
  }

  /**
   * Add DHCP lease
   */
  async addDhcpLease(config: {
    address: string;
    macAddress: string;
    comment?: string;
  }): Promise<void> {
    try {
      if (!this.connected) await this.connect();
      await this.api.write('/ip/dhcp-server/lease/add', config);
    } catch (error) {
      console.error('Failed to add DHCP lease:', error);
      throw error;
    }
  }

  /**
   * Remove DHCP lease
   */
  async removeDhcpLease(leaseId: string): Promise<void> {
    try {
      if (!this.connected) await this.connect();
      await this.api.write('/ip/dhcp-server/lease/remove', { '.id': leaseId });
    } catch (error) {
      console.error('Failed to remove DHCP lease:', error);
      throw error;
    }
  }

  /**
   * Get wireless clients
   */
  async getWirelessClients(): Promise<any[]> {
    try {
      if (!this.connected) await this.connect();
      const response = await this.api.write('/interface/wireless/registration-table/print');
      return response;
    } catch (error) {
      console.error('Failed to get wireless clients:', error);
      throw error;
    }
  }

  /**
   * Get traffic statistics
   */
  async getTrafficStatistics(): Promise<any> {
    try {
      if (!this.connected) await this.connect();
      const interfaces = await this.getInterfaces();
      const stats: any = {};
      
      for (const iface of interfaces) {
        const txBytes = iface['tx-byte'] || 0;
        const rxBytes = iface['rx-byte'] || 0;
        stats[iface.name] = {
          txBytes,
          rxBytes,
          totalBytes: txBytes + rxBytes
        };
      }
      
      return stats;
    } catch (error) {
      console.error('Failed to get traffic statistics:', error);
      throw error;
    }
  }

  /**
   * Block IP address
   */
  async blockIP(ipAddress: string, reason: string): Promise<void> {
    try {
      if (!this.connected) await this.connect();
      await this.api.write('/ip/firewall/filter/add', {
        chain: 'forward',
        srcAddress: ipAddress,
        action: 'drop',
        comment: `EDUNET block: ${reason}`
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
      if (!this.connected) await this.connect();
      const rules = await this.getFirewallRules();
      const blockRules = rules.filter(rule => 
        rule.srcAddress === ipAddress && 
        rule.comment && 
        rule.comment.includes('EDUNET block')
      );
      
      for (const rule of blockRules) {
        await this.removeFirewallRule(rule['.id']);
      }
    } catch (error) {
      console.error('Failed to unblock IP:', error);
      throw error;
    }
  }

  /**
   * Get system logs
   */
  async getSystemLogs(options?: {
    topics?: string;
    limit?: number;
  }): Promise<any[]> {
    try {
      if (!this.connected) await this.connect();
      const params: any = {};
      if (options?.topics) params.topics = options.topics;
      if (options?.limit) params.limit = options.limit;
      
      const response = await this.api.write('/log/print', params);
      return response;
    } catch (error) {
      console.error('Failed to get system logs:', error);
      throw error;
    }
  }

  /**
   * Execute command
   */
  async executeCommand(command: string): Promise<any[]> {
    try {
      if (!this.connected) await this.connect();
      const response = await this.api.write(command);
      return response;
    } catch (error) {
      console.error('Failed to execute command:', error);
      throw error;
    }
  }

  /**
   * Reboot router
   */
  async reboot(): Promise<void> {
    try {
      if (!this.connected) await this.connect();
      await this.api.write('/system/reboot');
    } catch (error) {
      console.error('Failed to reboot router:', error);
      throw error;
    }
  }
}

/**
 * Create MikroTik integration instance
 */
export function createMikroTikIntegration(config: MikroTikConfig): MikroTikIntegration {
  return new MikroTikIntegration(config);
}

/**
 * Store encrypted MikroTik configuration
 */
export async function storeMikroTikConfig(
  deviceId: string,
  config: MikroTikConfig
): Promise<void> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  await NetworkDevice.findByIdAndUpdate(deviceId, {
    config: {
      ...config,
      password: encryptApiKey(config.password)
    }
  });
}

/**
 * Retrieve and decrypt MikroTik configuration
 */
export async function getMikroTikConfig(deviceId: string): Promise<MikroTikConfig> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  const device = await NetworkDevice.findById(deviceId);
  
  if (!device || device.type !== 'mikrotik') {
    throw new Error('Device not found or not a MikroTik device');
  }
  
  return {
    host: device.config.host,
    username: device.config.username,
    password: decryptApiKey(device.config.password),
    port: device.config.port,
    timeout: device.config.timeout
  };
}
