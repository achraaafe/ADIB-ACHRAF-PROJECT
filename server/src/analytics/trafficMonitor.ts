/**
 * Real-time Network Traffic Monitoring
 * Enterprise-grade traffic analysis and monitoring
 */

import { EventEmitter } from 'events';
import { publish, subscribe } from '../cache/redis';

interface TrafficData {
  timestamp: Date;
  userId?: string;
  ipAddress: string;
  websiteUrl: string;
  bytesDownloaded: number;
  bytesUploaded: number;
  duration: number;
  protocol: string;
  userAgent?: string;
}

interface TrafficStats {
  totalBytes: number;
  downloadBytes: number;
  uploadBytes: number;
  requestCount: number;
  uniqueUsers: number;
  topWebsites: { url: string; requests: number; bytes: number }[];
  topUsers: { userId: string; bytes: number; requests: number }[];
}

class TrafficMonitor extends EventEmitter {
  private trafficBuffer: TrafficData[] = [];
  private maxBufferSize: number = 10000;
  private aggregationInterval: number = 60000; // 1 minute
  private aggregationTimer?: NodeJS.Timeout;

  constructor() {
    super();
    this.startAggregation();
    this.setupRedisSubscription();
  }

  /**
   * Record traffic data
   */
  async recordTraffic(data: TrafficData): Promise<void> {
    try {
      // Add to buffer
      this.trafficBuffer.push(data);

      // Trim buffer if needed
      if (this.trafficBuffer.length > this.maxBufferSize) {
        this.trafficBuffer.shift();
      }

      // Publish to Redis for real-time updates
      await publish('traffic:events', JSON.stringify(data));

      // Emit event
      this.emit('traffic:recorded', data);
    } catch (error) {
      console.error('Failed to record traffic:', error);
      throw error;
    }
  }

  /**
   * Get traffic statistics for time period
   */
  async getTrafficStats(options: {
    startDate: Date;
    endDate: Date;
    userId?: string;
    siteId?: string;
    granularity?: 'minute' | 'hour' | 'day';
  }): Promise<TrafficStats> {
    try {
      // Filter traffic data by time range
      const filteredData = this.trafficBuffer.filter(data => {
        const timestamp = new Date(data.timestamp);
        return timestamp >= options.startDate && timestamp <= options.endDate;
      });

      // Apply additional filters
      let finalData = filteredData;
      if (options.userId) {
        finalData = finalData.filter(d => d.userId === options.userId);
      }

      // Calculate statistics
      const stats: TrafficStats = {
        totalBytes: 0,
        downloadBytes: 0,
        uploadBytes: 0,
        requestCount: finalData.length,
        uniqueUsers: new Set(finalData.map(d => d.userId)).size,
        topWebsites: this.calculateTopWebsites(finalData),
        topUsers: this.calculateTopUsers(finalData)
      };

      for (const data of finalData) {
        stats.totalBytes += data.bytesDownloaded + data.bytesUploaded;
        stats.downloadBytes += data.bytesDownloaded;
        stats.uploadBytes += data.bytesUploaded;
      }

      return stats;
    } catch (error) {
      console.error('Failed to get traffic stats:', error);
      throw error;
    }
  }

  /**
   * Get real-time traffic overview
   */
  async getRealTimeOverview(): Promise<{
    activeConnections: number;
    currentBandwidth: number;
    topWebsites: { url: string; requests: number }[];
    recentActivity: TrafficData[];
  }> {
    try {
      const recentActivity = this.trafficBuffer.slice(-100);
      const activeConnections = new Set(recentActivity.map(d => d.userId)).size;
      
      // Calculate current bandwidth (last minute)
      const oneMinuteAgo = new Date(Date.now() - 60000);
      const recentTraffic = recentActivity.filter(d => 
        new Date(d.timestamp) >= oneMinuteAgo
      );
      
      const currentBandwidth = recentTraffic.reduce((sum, d) => 
        sum + d.bytesDownloaded + d.bytesUploaded, 0
      );

      return {
        activeConnections,
        currentBandwidth,
        topWebsites: this.calculateTopWebsites(recentActivity).slice(0, 10),
        recentActivity: recentActivity.slice(-20)
      };
    } catch (error) {
      console.error('Failed to get real-time overview:', error);
      throw error;
    }
  }

  /**
   * Get traffic by user
   */
  async getUserTraffic(userId: string, options?: {
    startDate?: Date;
    endDate?: Date;
  }): Promise<TrafficData[]> {
    try {
      let data = this.trafficBuffer.filter(d => d.userId === userId);

      if (options?.startDate || options?.endDate) {
        data = data.filter(d => {
          const timestamp = new Date(d.timestamp);
          if (options.startDate && timestamp < options.startDate) return false;
          if (options.endDate && timestamp > options.endDate) return false;
          return true;
        });
      }

      return data;
    } catch (error) {
      console.error('Failed to get user traffic:', error);
      throw error;
    }
  }

  /**
   * Get traffic by website
   */
  async getWebsiteTraffic(websiteUrl: string, options?: {
    startDate?: Date;
    endDate?: Date;
  }): Promise<TrafficData[]> {
    try {
      let data = this.trafficBuffer.filter(d => 
        d.websiteUrl.includes(websiteUrl)
      );

      if (options?.startDate || options?.endDate) {
        data = data.filter(d => {
          const timestamp = new Date(d.timestamp);
          if (options.startDate && timestamp < options.startDate) return false;
          if (options.endDate && timestamp > options.endDate) return false;
          return true;
        });
      }

      return data;
    } catch (error) {
      console.error('Failed to get website traffic:', error);
      throw error;
    }
  }

  /**
   * Get traffic trends
   */
  async getTrafficTrends(options: {
    startDate: Date;
    endDate: Date;
    granularity: 'hour' | 'day';
  }): Promise<{
    timestamps: Date[];
    downloadBytes: number[];
    uploadBytes: number[];
    requestCount: number[];
  }> {
    try {
      const filteredData = this.trafficBuffer.filter(data => {
        const timestamp = new Date(data.timestamp);
        return timestamp >= options.startDate && timestamp <= options.endDate;
      });

      // Group by time period
      const groupedData = new Map<string, {
        downloadBytes: number;
        uploadBytes: number;
        requestCount: number;
      }>();

      for (const data of filteredData) {
        const timestamp = new Date(data.timestamp);
        const key = this.getTimeKey(timestamp, options.granularity);
        
        if (!groupedData.has(key)) {
          groupedData.set(key, {
            downloadBytes: 0,
            uploadBytes: 0,
            requestCount: 0
          });
        }

        const group = groupedData.get(key)!;
        group.downloadBytes += data.bytesDownloaded;
        group.uploadBytes += data.bytesUploaded;
        group.requestCount++;
      }

      // Convert to arrays
      const sortedKeys = Array.from(groupedData.keys()).sort();
      const timestamps = sortedKeys.map(k => new Date(k));
      const downloadBytes = sortedKeys.map(k => groupedData.get(k)!.downloadBytes);
      const uploadBytes = sortedKeys.map(k => groupedData.get(k)!.uploadBytes);
      const requestCount = sortedKeys.map(k => groupedData.get(k)!.requestCount);

      return {
        timestamps,
        downloadBytes,
        uploadBytes,
        requestCount
      };
    } catch (error) {
      console.error('Failed to get traffic trends:', error);
      throw error;
    }
  }

  /**
   * Calculate top websites
   */
  private calculateTopWebsites(data: TrafficData[]): { url: string; requests: number; bytes: number }[] {
    const websiteMap = new Map<string, { requests: number; bytes: number }>();

    for (const item of data) {
      const url = item.websiteUrl;
      if (!websiteMap.has(url)) {
        websiteMap.set(url, { requests: 0, bytes: 0 });
      }
      const stats = websiteMap.get(url)!;
      stats.requests++;
      stats.bytes += item.bytesDownloaded + item.bytesUploaded;
    }

    return Array.from(websiteMap.entries())
      .map(([url, stats]) => ({ url, requests: stats.requests, bytes: stats.bytes }))
      .sort((a, b) => b.bytes - a.bytes);
  }

  /**
   * Calculate top users
   */
  private calculateTopUsers(data: TrafficData[]): { userId: string; bytes: number; requests: number }[] {
    const userMap = new Map<string, { bytes: number; requests: number }>();

    for (const item of data) {
      if (!item.userId) continue;
      const userId = item.userId;
      if (!userMap.has(userId)) {
        userMap.set(userId, { bytes: 0, requests: 0 });
      }
      const stats = userMap.get(userId)!;
      stats.bytes += item.bytesDownloaded + item.bytesUploaded;
      stats.requests++;
    }

    return Array.from(userMap.entries())
      .map(([userId, stats]) => ({ userId, bytes: stats.bytes, requests: stats.requests }))
      .sort((a, b) => b.bytes - a.bytes);
  }

  /**
   * Get time key for grouping
   */
  private getTimeKey(date: Date, granularity: 'hour' | 'day'): string {
    if (granularity === 'hour') {
      return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        date.getHours(),
        0,
        0,
        0
      ).toISOString();
    } else {
      return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        0,
        0,
        0,
        0
      ).toISOString();
    }
  }

  /**
   * Start aggregation timer
   */
  private startAggregation(): void {
    this.aggregationTimer = setInterval(() => {
      this.aggregateTraffic();
    }, this.aggregationInterval);
  }

  /**
   * Aggregate traffic data
   */
  private async aggregateTraffic(): Promise<void> {
    try {
      if (this.trafficBuffer.length === 0) return;

      // Get data older than aggregation interval
      const cutoffTime = new Date(Date.now() - this.aggregationInterval);
      const dataToAggregate = this.trafficBuffer.filter(d => 
        new Date(d.timestamp) < cutoffTime
      );

      if (dataToAggregate.length === 0) return;

      // Calculate aggregated stats
      const aggregated = {
        timestamp: new Date(),
        totalRequests: dataToAggregate.length,
        totalBytes: dataToAggregate.reduce((sum, d) => 
          sum + d.bytesDownloaded + d.bytesUploaded, 0
        ),
        downloadBytes: dataToAggregate.reduce((sum, d) => sum + d.bytesDownloaded, 0),
        uploadBytes: dataToAggregate.reduce((sum, d) => sum + d.bytesUploaded, 0),
        uniqueUsers: new Set(dataToAggregate.map(d => d.userId)).size
      };

      // Publish aggregated data
      await publish('traffic:aggregated', JSON.stringify(aggregated));

      // Remove aggregated data from buffer
      this.trafficBuffer = this.trafficBuffer.filter(d => 
        new Date(d.timestamp) >= cutoffTime
      );

      // Emit event
      this.emit('traffic:aggregated', aggregated);
    } catch (error) {
      console.error('Failed to aggregate traffic:', error);
    }
  }

  /**
   * Setup Redis subscription for cross-server traffic data
   */
  private async setupRedisSubscription(): Promise<void> {
    try {
      await subscribe('traffic:events', (message) => {
        try {
          const data: TrafficData = JSON.parse(message);
          this.trafficBuffer.push(data);
          
          if (this.trafficBuffer.length > this.maxBufferSize) {
            this.trafficBuffer.shift();
          }

          this.emit('traffic:recorded', data);
        } catch (error) {
          console.error('Failed to process traffic event:', error);
        }
      });
    } catch (error) {
      console.error('Failed to setup Redis subscription:', error);
    }
  }

  /**
   * Stop monitoring
   */
  stop(): void {
    if (this.aggregationTimer) {
      clearInterval(this.aggregationTimer);
    }
    this.removeAllListeners();
  }

  /**
   * Get buffer size
   */
  getBufferSize(): number {
    return this.trafficBuffer.length;
  }

  /**
   * Clear buffer
   */
  clearBuffer(): void {
    this.trafficBuffer = [];
  }
}

// Singleton instance
let trafficMonitorInstance: TrafficMonitor | null = null;

/**
 * Get traffic monitor instance
 */
export function getTrafficMonitor(): TrafficMonitor {
  if (!trafficMonitorInstance) {
    trafficMonitorInstance = new TrafficMonitor();
  }
  return trafficMonitorInstance;
}

/**
 * Reset traffic monitor instance
 */
export function resetTrafficMonitor(): void {
  if (trafficMonitorInstance) {
    trafficMonitorInstance.stop();
    trafficMonitorInstance = null;
  }
}
