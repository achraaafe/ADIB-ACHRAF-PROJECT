/**
 * Prometheus Metrics Server
 * Enterprise-grade metrics collection and monitoring
 */

import { register, collectDefaultMetrics } from 'prom-client';

// Enable default metrics (CPU, memory, etc.)
collectDefaultMetrics({ register });
