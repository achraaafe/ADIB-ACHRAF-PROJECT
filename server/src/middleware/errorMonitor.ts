import { Request, Response, NextFunction } from 'express';

interface ErrorLog {
  timestamp: string;
  endpoint: string;
  method: string;
  error: string;
  stack?: string;
  statusCode: number;
  userId?: string;
}

const errorLogs: ErrorLog[] = [];

export const errorMonitor = (err: Error, req: Request, res: Response, next: NextFunction) => {
  const errorLog: ErrorLog = {
    timestamp: new Date().toISOString(),
    endpoint: req.path,
    method: req.method,
    error: err.message,
    stack: err.stack,
    statusCode: res.statusCode || 500,
    userId: (req as any).user?.id || 'anonymous'
  };

  errorLogs.push(errorLog);
  
  // Keep only last 100 errors
  if (errorLogs.length > 100) {
    errorLogs.shift();
  }

  console.error('🚨 Error detected:', {
    endpoint: errorLog.endpoint,
    method: errorLog.method,
    error: errorLog.error,
    statusCode: errorLog.statusCode
  });

  next(err);
};

export const getErrorLogs = () => errorLogs;

export const clearErrorLogs = () => {
  errorLogs.length = 0;
};

// API endpoint to get error logs
export const errorMonitorRouter = (_req: Request, res: Response) => {
  res.json({
    totalErrors: errorLogs.length,
    recentErrors: errorLogs.slice(-10),
    allErrors: errorLogs
  });
};
