/**
 * Captive Portal Integration
 * Enterprise guest access management and authentication
 */

import axios, { AxiosInstance } from 'axios';
import { encryptApiKey, decryptApiKey } from '../security/encryption';

interface CaptivePortalConfig {
  url: string;
  apiKey: string;
  radiusSecret?: string;
  timeout?: number;
}

interface PortalSession {
  sessionId: string;
  userId: string;
  ipAddress: string;
  macAddress: string;
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'expired' | 'terminated';
  bandwidthLimit?: number;
}

interface PortalUser {
  userId: string;
  username: string;
  password: string;
  email?: string;
  phone?: string;
  company?: string;
}

class CaptivePortalIntegration {
  private client: AxiosInstance;
  private config: CaptivePortalConfig;

  constructor(config: CaptivePortalConfig) {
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
   * Test connection to Captive Portal
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/api/v1/status');
      return response.status === 200;
    } catch (error) {
      console.error('Captive Portal connection test failed:', error);
      return false;
    }
  }

  /**
   * Get portal status
   */
  async getStatus(): Promise<any> {
    try {
      const response = await this.client.get('/api/v1/status');
      return response.data;
    } catch (error) {
      console.error('Failed to get portal status:', error);
      throw error;
    }
  }

  /**
   * Create portal user
   */
  async createUser(user: PortalUser): Promise<string> {
    try {
      const response = await this.client.post('/api/v1/users', user);
      return response.data.userId;
    } catch (error) {
      console.error('Failed to create portal user:', error);
      throw error;
    }
  }

  /**
   * Update portal user
   */
  async updateUser(userId: string, updates: Partial<PortalUser>): Promise<void> {
    try {
      await this.client.put(`/api/v1/users/${userId}`, updates);
    } catch (error) {
      console.error('Failed to update portal user:', error);
      throw error;
    }
  }

  /**
   * Delete portal user
   */
  async deleteUser(userId: string): Promise<void> {
    try {
      await this.client.delete(`/api/v1/users/${userId}`);
    } catch (error) {
      console.error('Failed to delete portal user:', error);
      throw error;
    }
  }

  /**
   * Get portal user
   */
  async getUser(userId: string): Promise<any> {
    try {
      const response = await this.client.get(`/api/v1/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get portal user:', error);
      throw error;
    }
  }

  /**
   * Authenticate user via RADIUS
   */
  async authenticateUser(username: string, password: string): Promise<boolean> {
    try {
      const response = await this.client.post('/api/v1/auth/radius', {
        username,
        password,
        secret: this.config.radiusSecret
      });
      return response.data.authenticated;
    } catch (error) {
      console.error('Failed to authenticate user:', error);
      throw error;
    }
  }

  /**
   * Create session
   */
  async createSession(session: Omit<PortalSession, 'sessionId' | 'status'>): Promise<string> {
    try {
      const response = await this.client.post('/api/v1/sessions', session);
      return response.data.sessionId;
    } catch (error) {
      console.error('Failed to create session:', error);
      throw error;
    }
  }

  /**
   * Get session
   */
  async getSession(sessionId: string): Promise<any> {
    try {
      const response = await this.client.get(`/api/v1/sessions/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get session:', error);
      throw error;
    }
  }

  /**
   * Get active sessions
   */
  async getActiveSessions(): Promise<PortalSession[]> {
    try {
      const response = await this.client.get('/api/v1/sessions/active');
      return response.data;
    } catch (error) {
      console.error('Failed to get active sessions:', error);
      throw error;
    }
  }

  /**
   * Get user sessions
   */
  async getUserSessions(userId: string): Promise<PortalSession[]> {
    try {
      const response = await this.client.get(`/api/v1/users/${userId}/sessions`);
      return response.data;
    } catch (error) {
      console.error('Failed to get user sessions:', error);
      throw error;
    }
  }

  /**
   * Terminate session
   */
  async terminateSession(sessionId: string, reason?: string): Promise<void> {
    try {
      await this.client.post(`/api/v1/sessions/${sessionId}/terminate`, { reason });
    } catch (error) {
      console.error('Failed to terminate session:', error);
      throw error;
    }
  }

  /**
   * Terminate all user sessions
   */
  async terminateUserSessions(userId: string, reason?: string): Promise<void> {
    try {
      await this.client.post(`/api/v1/users/${userId}/terminate-all`, { reason });
    } catch (error) {
      console.error('Failed to terminate user sessions:', error);
      throw error;
    }
  }

  /**
   * Extend session
   */
  async extendSession(sessionId: string, additionalMinutes: number): Promise<void> {
    try {
      await this.client.post(`/api/v1/sessions/${sessionId}/extend`, {
        additionalMinutes
      });
    } catch (error) {
      console.error('Failed to extend session:', error);
      throw error;
    }
  }

  /**
   * Set session bandwidth limit
   */
  async setSessionBandwidth(sessionId: string, bandwidthLimit: number): Promise<void> {
    try {
      await this.client.put(`/api/v1/sessions/${sessionId}/bandwidth`, {
        bandwidthLimit
      });
    } catch (error) {
      console.error('Failed to set session bandwidth:', error);
      throw error;
    }
  }

  /**
   * Get session statistics
   */
  async getSessionStatistics(sessionId: string): Promise<any> {
    try {
      const response = await this.client.get(`/api/v1/sessions/${sessionId}/stats`);
      return response.data;
    } catch (error) {
      console.error('Failed to get session statistics:', error);
      throw error;
    }
  }

  /**
   * Get portal statistics
   */
  async getPortalStatistics(options?: {
    startDate?: Date;
    endDate?: Date;
  }): Promise<any> {
    try {
      const params: any = {};
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      
      const response = await this.client.get('/api/v1/statistics', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get portal statistics:', error);
      throw error;
    }
  }

  /**
   * Get access logs
   */
  async getAccessLogs(options?: {
    startDate?: Date;
    endDate?: Date;
    userId?: string;
    limit?: number;
  }): Promise<any[]> {
    try {
      const params: any = {};
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      if (options?.userId) params.userId = options.userId;
      if (options?.limit) params.limit = options.limit;
      
      const response = await this.client.get('/api/v1/logs/access', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get access logs:', error);
      throw error;
    }
  }

  /**
   * Get authentication logs
   */
  async getAuthLogs(options?: {
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<any[]> {
    try {
      const params: any = {};
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      if (options?.limit) params.limit = options.limit;
      
      const response = await this.client.get('/api/v1/logs/auth', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get auth logs:', error);
      throw error;
    }
  }

  /**
   * Configure portal settings
   */
  async configureSettings(settings: {
    portalName?: string;
    welcomeMessage?: string;
    termsOfService?: string;
    sessionTimeoutMinutes?: number;
    bandwidthLimitMbps?: number;
    requireEmail?: boolean;
    requirePhone?: boolean;
  }): Promise<void> {
    try {
      await this.client.put('/api/v1/settings', settings);
    } catch (error) {
      console.error('Failed to configure portal settings:', error);
      throw error;
    }
  }

  /**
   * Get portal settings
   */
  async getSettings(): Promise<any> {
    try {
      const response = await this.client.get('/api/v1/settings');
      return response.data;
    } catch (error) {
      console.error('Failed to get portal settings:', error);
      throw error;
    }
  }

  /**
   * Get connected devices
   */
  async getConnectedDevices(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/v1/devices');
      return response.data;
    } catch (error) {
      console.error('Failed to get connected devices:', error);
      throw error;
    }
  }

  /**
   * Disconnect device
   */
  async disconnectDevice(macAddress: string, reason?: string): Promise<void> {
    try {
      await this.client.post(`/api/v1/devices/${macAddress}/disconnect`, { reason });
    } catch (error) {
      console.error('Failed to disconnect device:', error);
      throw error;
    }
  }

  /**
   * Block device
   */
  async blockDevice(macAddress: string, reason?: string): Promise<void> {
    try {
      await this.client.post(`/api/v1/devices/${macAddress}/block`, { reason });
    } catch (error) {
      console.error('Failed to block device:', error);
      throw error;
    }
  }

  /**
   * Unblock device
   */
  async unblockDevice(macAddress: string): Promise<void> {
    try {
      await this.client.post(`/api/v1/devices/${macAddress}/unblock`);
    } catch (error) {
      console.error('Failed to unblock device:', error);
      throw error;
    }
  }

  /**
   * Get bandwidth usage
   */
  async getBandwidthUsage(options?: {
    startDate?: Date;
    endDate?: Date;
    userId?: string;
  }): Promise<any> {
    try {
      const params: any = {};
      if (options?.startDate) params.startDate = options.startDate.toISOString();
      if (options?.endDate) params.endDate = options.endDate.toISOString();
      if (options?.userId) params.userId = options.userId;
      
      const response = await this.client.get('/api/v1/bandwidth', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get bandwidth usage:', error);
      throw error;
    }
  }

  /**
   * Sync with RADIUS server
   */
  async syncWithRadius(): Promise<void> {
    try {
      await this.client.post('/api/v1/sync/radius');
    } catch (error) {
      console.error('Failed to sync with RADIUS:', error);
      throw error;
    }
  }

  /**
   * Get portal template
   */
  async getTemplate(): Promise<string> {
    try {
      const response = await this.client.get('/api/v1/template');
      return response.data.content;
    } catch (error) {
      console.error('Failed to get portal template:', error);
      throw error;
    }
  }

  /**
   * Update portal template
   */
  async updateTemplate(content: string): Promise<void> {
    try {
      await this.client.put('/api/v1/template', { content });
    } catch (error) {
      console.error('Failed to update portal template:', error);
      throw error;
    }
  }
}

/**
 * Create Captive Portal integration instance
 */
export function createCaptivePortalIntegration(config: CaptivePortalConfig): CaptivePortalIntegration {
  return new CaptivePortalIntegration(config);
}

/**
 * Store encrypted Captive Portal configuration
 */
export async function storeCaptivePortalConfig(
  deviceId: string,
  config: CaptivePortalConfig
): Promise<void> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  await NetworkDevice.findByIdAndUpdate(deviceId, {
    config: {
      ...config,
      apiKey: encryptApiKey(config.apiKey),
      radiusSecret: config.radiusSecret ? encryptApiKey(config.radiusSecret) : undefined
    }
  });
}

/**
 * Retrieve and decrypt Captive Portal configuration
 */
export async function getCaptivePortalConfig(deviceId: string): Promise<CaptivePortalConfig> {
  const NetworkDevice = require('../models/networkDevice').default;
  
  const device = await NetworkDevice.findById(deviceId);
  
  if (!device || device.type !== 'captive-portal') {
    throw new Error('Device not found or not a Captive Portal device');
  }
  
  return {
    url: device.config.url,
    apiKey: decryptApiKey(device.config.apiKey),
    radiusSecret: device.config.radiusSecret ? decryptApiKey(device.config.radiusSecret) : undefined,
    timeout: device.config.timeout
  };
}
