/**
 * Predictive Analytics for Capacity Planning
 * Enterprise-grade forecasting and capacity planning
 */

interface TrafficDataPoint {
  timestamp: Date;
  totalBytes: number;
  requestCount: number;
  activeUsers: number;
}

interface PredictionResult {
  timestamp: Date;
  predictedValue: number;
  confidence: number;
  lowerBound: number;
  upperBound: number;
}

interface CapacityRecommendation {
  currentCapacity: number;
  predictedCapacity: number;
  recommendedCapacity: number;
  reason: string;
  urgency: 'low' | 'medium' | 'high';
}

class PredictiveAnalytics {
  private historicalData: Map<string, TrafficDataPoint[]> = new Map();
  private maxHistorySize: number = 10000;

  /**
   * Add historical data point
   */
  addDataPoint(key: string, data: TrafficDataPoint): void {
    if (!this.historicalData.has(key)) {
      this.historicalData.set(key, []);
    }

    const dataPoints = this.historicalData.get(key)!;
    dataPoints.push(data);

    // Keep only recent data
    if (dataPoints.length > this.maxHistorySize) {
      dataPoints.shift();
    }

    // Sort by timestamp
    dataPoints.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  /**
   * Predict future traffic using simple moving average
   */
  predictTraffic(
    key: string,
    forecastDays: number = 7,
    metric: 'totalBytes' | 'requestCount' | 'activeUsers' = 'totalBytes'
  ): PredictionResult[] {
    const dataPoints = this.historicalData.get(key);
    if (!dataPoints || dataPoints.length < 7) {
      return [];
    }

    const predictions: PredictionResult[] = [];
    const windowSize = 7; // 7-day moving average

    for (let i = 1; i <= forecastDays; i++) {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + i);

      // Calculate moving average
      const recentData = dataPoints.slice(-windowSize);
      const values = recentData.map(d => d[metric]);
      const average = values.reduce((sum, v) => sum + v, 0) / values.length;

      // Calculate standard deviation for confidence interval
      const variance = values.reduce((sum, v) => sum + Math.pow(v - average, 2), 0) / values.length;
      const stdDev = Math.sqrt(variance);

      // Apply trend adjustment (simple linear trend)
      const trend = this.calculateTrend(values);
      const predictedValue = average + (trend * i);

      // Calculate confidence interval
      const margin = stdDev * 1.96; // 95% confidence

      predictions.push({
        timestamp: futureDate,
        predictedValue: Math.max(0, predictedValue),
        confidence: 0.85, // Base confidence for simple model
        lowerBound: Math.max(0, predictedValue - margin),
        upperBound: predictedValue + margin
      });
    }

    return predictions;
  }

  /**
   * Calculate linear trend
   */
  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;

    const n = values.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += values[i];
      sumXY += i * values[i];
      sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope;
  }

  /**
   * Predict peak usage times
   */
  predictPeakUsage(key: string): {
    hourlyPattern: { hour: number; avgValue: number }[];
    peakHour: number;
    peakValue: number;
  } {
    const dataPoints = this.historicalData.get(key);
    if (!dataPoints || dataPoints.length < 24) {
      return {
        hourlyPattern: [],
        peakHour: -1,
        peakValue: 0
      };
    }

    // Group by hour
    const hourlyData = new Map<number, number[]>();

    for (const data of dataPoints) {
      const hour = data.timestamp.getHours();
      if (!hourlyData.has(hour)) {
        hourlyData.set(hour, []);
      }
      hourlyData.get(hour)!.push(data.totalBytes);
    }

    // Calculate hourly averages
    const hourlyPattern: { hour: number; avgValue: number }[] = [];
    let peakHour = -1;
    let peakValue = 0;

    for (const [hour, values] of hourlyData) {
      const avgValue = values.reduce((sum, v) => sum + v, 0) / values.length;
      hourlyPattern.push({ hour, avgValue });

      if (avgValue > peakValue) {
        peakHour = hour;
        peakValue = avgValue;
      }
    }

    hourlyPattern.sort((a, b) => a.hour - b.hour);

    return {
      hourlyPattern,
      peakHour,
      peakValue
    };
  }

  /**
   * Generate capacity recommendations
   */
  generateCapacityRecommendation(
    key: string,
    currentCapacity: number,
    forecastDays: number = 30
  ): CapacityRecommendation {
    const predictions = this.predictTraffic(key, forecastDays, 'totalBytes');
    
    if (predictions.length === 0) {
      return {
        currentCapacity,
        predictedCapacity: currentCapacity,
        recommendedCapacity: currentCapacity,
        reason: 'Insufficient historical data for prediction',
        urgency: 'low'
      };
    }

    // Get maximum predicted value
    const maxPredicted = Math.max(...predictions.map(p => p.upperBound));
    const avgPredicted = predictions.reduce((sum, p) => sum + p.predictedValue, 0) / predictions.length;

    // Calculate recommended capacity (with safety margin)
    const safetyMargin = 1.2; // 20% safety margin
    const recommendedCapacity = Math.ceil(maxPredicted * safetyMargin);

    // Determine urgency
    let urgency: 'low' | 'medium' | 'high' = 'low';
    let reason = '';

    if (maxPredicted > currentCapacity) {
      urgency = 'high';
      reason = `Predicted traffic (${this.formatBytes(maxPredicted)}) exceeds current capacity (${this.formatBytes(currentCapacity)})`;
    } else if (maxPredicted > currentCapacity * 0.8) {
      urgency = 'medium';
      reason = `Predicted traffic (${this.formatBytes(maxPredicted)}) approaching current capacity (${this.formatBytes(currentCapacity)})`;
    } else if (avgPredicted > currentCapacity * 0.6) {
      urgency = 'low';
      reason = `Predicted traffic (${this.formatBytes(avgPredicted)}) within acceptable range`;
    } else {
      reason = `Current capacity sufficient for predicted traffic`;
    }

    return {
      currentCapacity,
      predictedCapacity: maxPredicted,
      recommendedCapacity,
      reason,
      urgency
    };
  }

  /**
   * Detect seasonal patterns
   */
  detectSeasonalPatterns(key: string): {
    dailyPattern: number[];
    weeklyPattern: number[];
    monthlyPattern: number[];
  } {
    const dataPoints = this.historicalData.get(key);
    if (!dataPoints || dataPoints.length < 30) {
      return {
        dailyPattern: [],
        weeklyPattern: [],
        monthlyPattern: []
      };
    }

    // Daily pattern (hour of day)
    const dailyPattern = new Array(24).fill(0);
    const dailyCounts = new Array(24).fill(0);

    // Weekly pattern (day of week)
    const weeklyPattern = new Array(7).fill(0);
    const weeklyCounts = new Array(7).fill(0);

    // Monthly pattern (day of month)
    const monthlyPattern = new Array(31).fill(0);
    const monthlyCounts = new Array(31).fill(0);

    for (const data of dataPoints) {
      const hour = data.timestamp.getHours();
      const dayOfWeek = data.timestamp.getDay();
      const dayOfMonth = data.timestamp.getDate();

      dailyPattern[hour] += data.totalBytes;
      dailyCounts[hour]++;

      weeklyPattern[dayOfWeek] += data.totalBytes;
      weeklyCounts[dayOfWeek]++;

      monthlyPattern[dayOfMonth] += data.totalBytes;
      monthlyCounts[dayOfMonth]++;
    }

    // Calculate averages
    return {
      dailyPattern: dailyPattern.map((sum, i) => dailyCounts[i] > 0 ? sum / dailyCounts[i] : 0),
      weeklyPattern: weeklyPattern.map((sum, i) => weeklyCounts[i] > 0 ? sum / weeklyCounts[i] : 0),
      monthlyPattern: monthlyPattern.map((sum, i) => monthlyCounts[i] > 0 ? sum / monthlyCounts[i] : 0)
    };
  }

  /**
   * Forecast bandwidth requirements
   */
  forecastBandwidthRequirements(
    key: string,
    forecastDays: number = 30
  ): {
    dailyRequirements: { date: Date; requiredMbps: number }[];
    peakRequirement: number;
    averageRequirement: number;
  } {
    const predictions = this.predictTraffic(key, forecastDays, 'totalBytes');
    
    if (predictions.length === 0) {
      return {
        dailyRequirements: [],
        peakRequirement: 0,
        averageRequirement: 0
      };
    }

    // Convert bytes to Mbps (assuming 86400 seconds per day)
    const dailyRequirements = predictions.map(p => ({
      date: p.timestamp,
      requiredMbps: (p.predictedValue * 8) / 86400 / 1000000 // Convert bytes to Mbps
    }));

    const peakRequirement = Math.max(...dailyRequirements.map(r => r.requiredMbps));
    const averageRequirement = dailyRequirements.reduce((sum, r) => sum + r.requiredMbps, 0) / dailyRequirements.length;

    return {
      dailyRequirements,
      peakRequirement,
      averageRequirement
    };
  }

  /**
   * Get growth rate
   */
  getGrowthRate(key: string, period: 'week' | 'month' | 'quarter' = 'month'): number {
    const dataPoints = this.historicalData.get(key);
    if (!dataPoints || dataPoints.length < 2) return 0;

    const now = new Date();
    const periodDays = period === 'week' ? 7 : period === 'month' ? 30 : 90;
    const startDate = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);

    const recentData = dataPoints.filter(d => d.timestamp >= startDate);
    
    if (recentData.length < 2) return 0;

    const firstValue = recentData[0].totalBytes;
    const lastValue = recentData[recentData.length - 1].totalBytes;

    if (firstValue === 0) return 0;

    return ((lastValue - firstValue) / firstValue) * 100;
  }

  /**
   * Format bytes to human readable
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Clear historical data
   */
  clearHistoricalData(): void {
    this.historicalData.clear();
  }

  /**
   * Get data statistics
   */
  getDataStatistics(): {
    totalKeys: number;
    totalDataPoints: number;
  } {
    let totalDataPoints = 0;
    for (const dataPoints of this.historicalData.values()) {
      totalDataPoints += dataPoints.length;
    }

    return {
      totalKeys: this.historicalData.size,
      totalDataPoints
    };
  }
}

// Singleton instance
let predictiveAnalyticsInstance: PredictiveAnalytics | null = null;

/**
 * Get predictive analytics instance
 */
export function getPredictiveAnalytics(): PredictiveAnalytics {
  if (!predictiveAnalyticsInstance) {
    predictiveAnalyticsInstance = new PredictiveAnalytics();
  }
  return predictiveAnalyticsInstance;
}

/**
 * Reset predictive analytics instance
 */
export function resetPredictiveAnalytics(): void {
  if (predictiveAnalyticsInstance) {
    predictiveAnalyticsInstance.clearHistoricalData();
    predictiveAnalyticsInstance = null;
  }
}
