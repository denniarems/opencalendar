type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  context?: Record<string, unknown>;
  error?: Error;
}

const logs: LogEntry[] = [];
const MAX_LOGS = 1000;

export function log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
  const entry: LogEntry = {
    level,
    message,
    timestamp: Date.now(),
    context,
  };

  logs.push(entry);
  if (logs.length > MAX_LOGS) {
    logs.shift();
  }

  const logMessage = `[${level.toUpperCase()}] ${message}`;
  if (context) {
    console.log(logMessage, context);
  } else {
    console.log(logMessage);
  }
}

export function logError(message: string, error: Error, context?: Record<string, unknown>): void {
  const entry: LogEntry = {
    level: "error",
    message,
    timestamp: Date.now(),
    context,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
  };

  logs.push(entry);
  if (logs.length > MAX_LOGS) {
    logs.shift();
  }

  console.error(`[ERROR] ${message}`, error, context);
}

export function logInfo(message: string, context?: Record<string, unknown>): void {
  log("info", message, context);
}

export function logWarn(message: string, context?: Record<string, unknown>): void {
  log("warn", message, context);
}

export function logDebug(message: string, context?: Record<string, unknown>): void {
  log("debug", message, context);
}

export function getRecentLogs(count: number = 100): LogEntry[] {
  return logs.slice(-count);
}

export function getLogsByLevel(level: LogLevel): LogEntry[] {
  return logs.filter((entry) => entry.level === level);
}

export function clearLogs(): void {
  logs.length = 0;
}

export interface PerformanceMetric {
  functionName: string;
  duration: number;
  timestamp: number;
  success: boolean;
}

const performanceMetrics: PerformanceMetric[] = [];
const MAX_METRICS = 1000;

export function recordPerformance(functionName: string, duration: number, success: boolean): void {
  const metric: PerformanceMetric = {
    functionName,
    duration,
    timestamp: Date.now(),
    success,
  };

  performanceMetrics.push(metric);
  if (performanceMetrics.length > MAX_METRICS) {
    performanceMetrics.shift();
  }

  if (duration > 1000) {
    logWarn(`Slow function execution: ${functionName}`, { duration, success });
  }
}

export function getPerformanceMetrics(count: number = 100): PerformanceMetric[] {
  return performanceMetrics.slice(-count);
}

export function getAveragePerformance(functionName?: string): Record<string, number> {
  const filtered = functionName
    ? performanceMetrics.filter((m) => m.functionName === functionName)
    : performanceMetrics;

  if (filtered.length === 0) {
    return {};
  }

  const total = filtered.reduce((acc, m) => acc + m.duration, 0);
  const avg = total / filtered.length;

  return { average: avg, count: filtered.length };
}

export function withPerformanceLogging<T>(functionName: string, handler: () => T): T {
  const start = Date.now();
  try {
    const result = handler();
    const duration = Date.now() - start;
    recordPerformance(functionName, duration, true);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    recordPerformance(functionName, duration, false);
    throw error;
  }
}

export async function withPerformanceLoggingAsync<T>(
  functionName: string,
  handler: () => Promise<T>,
): Promise<T> {
  const start = Date.now();
  try {
    const result = await handler();
    const duration = Date.now() - start;
    recordPerformance(functionName, duration, true);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    recordPerformance(functionName, duration, false);
    throw error;
  }
}
