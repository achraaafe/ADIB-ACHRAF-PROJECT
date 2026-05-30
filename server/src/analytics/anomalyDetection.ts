/**
 * Machine Learning Anomaly Detection
 * Enterprise-grade network traffic anomaly detection
 */

interface TrafficSample {
  timestamp: Date;
  userId?: string;
  ipAddress: string;
  bytesDownloaded: number;
  bytesUploaded: number;
  duration: number;
  requestCount: number;
}

interface AnomalyResult {
  isAnomaly: boolean;
  score: number;
  type: 'volume' | 'pattern' | 'behavior' | 'security';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
}

interface BaselineStats {
  mean: number;
  stdDev: number;
  min: number;
  max: number;
  percentile95: number;
  percentile99: number;
}

class AnomalyDetector {
  private baselineData: Map<string, TrafficSample[]> = new Map();
  private baselines: Map<string, BaselineStats> = new Map();
  private windowSize: number = 1000;
  private threshold: number = 3; // Standard deviations

  /**
   * Add traffic sample for baseline
   */
  addSample(key: string, sample: TrafficSample): void {
    if (!this.baselineData.has(key)) {
      this.baselineData.set(key, []);
    }

    const samples = this.baselineData.get(key)!;
    samples.push(sample);

    // Keep only recent samples
    if (samples.length > this.windowSize) {
      samples.shift();
    }

    // Update baseline periodically
    if (samples.length % 100 === 0) {
      this.updateBaseline(key);
    }
  }

  /**
   * Update baseline statistics
   */
  private updateBaseline(key: string): void {
    const samples = this.baselineData.get(key);
    if (!samples || samples.length < 10) return;

    const values = samples.map(s => s.bytesDownloaded + s.bytesUploaded);
    
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    const sorted = [...values].sort((a, b) => a - b);
    const percentile95 = sorted[Math.floor(sorted.length * 0.95)];
    const percentile99 = sorted[Math.floor(sorted.length * 0.99)];

    this.baselines.set(key, {
      mean,
      stdDev,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      percentile95,
      percentile99
    });
  }

  /**
   * Detect anomalies in traffic sample
   */
  detectAnomalies(sample: TrafficSample): AnomalyResult[] {
    const anomalies: AnomalyResult[] = [];
    const totalBytes = sample.bytesDownloaded + sample.bytesUploaded;

    // Check volume anomalies
    const volumeAnomaly = this.detectVolumeAnomaly(sample.userId || sample.ipAddress, totalBytes);
    if (volumeAnomaly) anomalies.push(volumeAnomaly);

    // Check pattern anomalies
    const patternAnomaly = this.detectPatternAnomaly(sample);
    if (patternAnomaly) anomalies.push(patternAnomaly);

    // Check behavior anomalies
    const behaviorAnomaly = this.detectBehaviorAnomaly(sample);
    if (behaviorAnomaly) anomalies.push(behaviorAnomaly);

    // Check security anomalies
    const securityAnomaly = this.detectSecurityAnomaly(sample);
    if (securityAnomaly) anomalies.push(securityAnomaly);

    return anomalies;
  }

  /**
   * Detect volume anomalies
   */
  private detectVolumeAnomaly(key: string, value: number): AnomalyResult | null {
    const baseline = this.baselines.get(key);
    if (!baseline) return null;

    const zScore = Math.abs((value - baseline.mean) / baseline.stdDev);

    if (zScore > this.threshold) {
      const severity = zScore > 5 ? 'critical' : zScore > 4 ? 'high' : zScore > 3 ? 'medium' : 'low';
      
      return {
        isAnomaly: true,
        score: zScore,
        type: 'volume',
        description: `Traffic volume ${value} bytes is ${zScore.toFixed(2)} standard deviations from baseline (${baseline.mean.toFixed(0)} bytes)`,
        severity,
        confidence: Math.min(zScore / this.threshold, 1)
      };
    }

    return null;
  }

  /**
   * Detect pattern anomalies
   */
  private detectPatternAnomaly(sample: TrafficSample): AnomalyResult | null {
    const samples = this.baselineData.get(sample.userId || sample.ipAddress);
    if (!samples || samples.length < 10) return null;

    const recentSamples = samples.slice(-10);
    const ratios = recentSamples.map(s => s.bytesDownloaded / (s.bytesUploaded || 1));
    
    const avgRatio = ratios.reduce((sum, r) => sum + r, 0) / ratios.length;
    const currentRatio = sample.bytesDownloaded / (sample.bytesUploaded || 1);

    const ratioDeviation = Math.abs(currentRatio - avgRatio) / avgRatio;

    if (ratioDeviation > 2) {
      return {
        isAnomaly: true,
        score: ratioDeviation,
        type: 'pattern',
        description: `Download/upload ratio deviation detected: ${currentRatio.toFixed(2)} vs baseline ${avgRatio.toFixed(2)}`,
        severity: ratioDeviation > 5 ? 'high' : 'medium',
        confidence: Math.min(ratioDeviation / 2, 1)
      };
    }

    return null;
  }

  /**
   * Detect behavior anomalies
   */
  private detectBehaviorAnomaly(sample: TrafficSample): AnomalyResult | null {
    const samples = this.baselineData.get(sample.userId || sample.ipAddress);
    if (!samples || samples.length < 20) return null;

    const recentSamples = samples.slice(-20);
    const avgDuration = recentSamples.reduce((sum, s) => sum + s.duration, 0) / recentSamples.length;
    
    const durationDeviation = Math.abs(sample.duration - avgDuration) / avgDuration;

    if (durationDeviation > 3) {
      return {
        isAnomaly: true,
        score: durationDeviation,
        type: 'behavior',
        description: `Session duration anomaly: ${sample.duration}s vs baseline ${avgDuration.toFixed(0)}s`,
        severity: durationDeviation > 5 ? 'high' : 'medium',
        confidence: Math.min(durationDeviation / 3, 1)
      };
    }

    return null;
  }

  /**
   * Detect security anomalies
   */
  private detectSecurityAnomaly(sample: TrafficSample): AnomalyResult | null {
    // Check for suspicious patterns
    const anomalies: string[] = [];

    // Very high download volume in short time
    if (sample.bytesDownloaded > 1000000000 && sample.duration < 60) {
      anomalies.push('Excessive download volume in short duration');
    }

    // Very high upload volume (potential data exfiltration)
    if (sample.bytesUploaded > 100000000 && sample.duration < 60) {
      anomalies.push('Excessive upload volume (potential data exfiltration)');
    }

    // Unusual protocol usage
    if (sample.duration > 3600 && sample.bytesDownloaded < 1000) {
      anomalies.push('Long duration with minimal data transfer (potential tunneling)');
    }

    if (anomalies.length > 0) {
      return {
        isAnomaly: true,
        score: anomalies.length,
        type: 'security',
        description: anomalies.join('; '),
        severity: 'high',
        confidence: 0.8
      };
    }

    return null;
  }

  /**
   * Get baseline statistics
   */
  getBaselineStats(key: string): BaselineStats | null {
    return this.baselines.get(key) || null;
  }

  /**
   * Train model with historical data
   */
  async trainModel(historicalData: TrafficSample[]): Promise<void> {
    // Group data by key (userId or ipAddress)
    const groupedData = new Map<string, TrafficSample[]>();

    for (const sample of historicalData) {
      const key = sample.userId || sample.ipAddress;
      if (!groupedData.has(key)) {
        groupedData.set(key, []);
      }
      groupedData.get(key)!.push(sample);
    }

    // Update baselines for each key
    for (const [key, samples] of groupedData) {
      this.baselineData.set(key, samples);
      this.updateBaseline(key);
    }
  }

  /**
   * Get anomaly statistics
   */
  getAnomalyStats(): {
    totalBaselines: number;
    totalSamples: number;
  } {
    let totalSamples = 0;
    for (const samples of this.baselineData.values()) {
      totalSamples += samples.length;
    }

    return {
      totalBaselines: this.baselines.size,
      totalSamples
    };
  }

  /**
   * Clear all baselines
   */
  clearBaselines(): void {
    this.baselineData.clear();
    this.baselines.clear();
  }

  /**
   * Set detection threshold
   */
  setThreshold(threshold: number): void {
    this.threshold = threshold;
  }

  /**
   * Get detection threshold
   */
  getThreshold(): number {
    return this.threshold;
  }
}

// Singleton instance
let anomalyDetectorInstance: AnomalyDetector | null = null;

/**
 * Get anomaly detector instance
 */
export function getAnomalyDetector(): AnomalyDetector {
  if (!anomalyDetectorInstance) {
    anomalyDetectorInstance = new AnomalyDetector();
  }
  return anomalyDetectorInstance;
}

/**
 * Reset anomaly detector instance
 */
export function resetAnomalyDetector(): void {
  if (anomalyDetectorInstance) {
    anomalyDetectorInstance.clearBaselines();
    anomalyDetectorInstance = null;
  }
}
