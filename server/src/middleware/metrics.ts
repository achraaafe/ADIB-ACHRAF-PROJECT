/**
 * Prometheus Metrics Middleware
 * Enterprise-grade metrics collection
 */

import { Request, Response, NextFunction } from 'express';
import { register, Counter, Histogram, Gauge, Summary } from 'prom-client';

// HTTP request counter
const httpRequestCounter = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

// HTTP request duration histogram
const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.1, 0.5, 1, 2, 5, 10],
});

// Active connections gauge
const activeConnections = new Gauge({
  name: 'active_connections',
  help: 'Number of active connections',
});

// Response size summary
const responseSize = new Summary({
  name: 'response_size_bytes',
  help: 'Response size in bytes',
  labelNames: ['route'],
});

export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  
  // Increment active connections
  activeConnections.inc();

  // Track response size
  const originalSend = res.send;
  res.send = function (data) {
    responseSize.observe({ route: req.route?.path || req.path }, Buffer.byteLength(data));
    return originalSend.call(this, data);
  };

  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    
    // Record metrics
    httpRequestCounter.inc({
      method: req.method,
      route: req.route?.path || req.path,
      status_code: res.statusCode,
    });

    httpRequestDuration.observe({
      method: req.method,
      route: req.route?.path || req.path,
    }, duration);

    // Decrement active connections
    activeConnections.dec();
  });

  next();
}

export function startMetricsServer(): void {
  const port = parseInt(process.env.PROMETHEUS_PORT || '9090');
  
  const express = require('express');
  const metricsApp = express();

  metricsApp.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  });

  metricsApp.listen(port, () => {
    console.log(`Metrics server listening on port ${port}`);
  });
}

export { register };
