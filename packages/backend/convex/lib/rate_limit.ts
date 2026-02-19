const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const DEFAULT_LIMIT = 100;
const DEFAULT_WINDOW_MS = 60 * 1000;

export interface RateLimitConfig {
  limit: number;
  windowMs: number;
}

const defaultConfig: RateLimitConfig = {
  limit: DEFAULT_LIMIT,
  windowMs: DEFAULT_WINDOW_MS,
};

export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = defaultConfig,
): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + config.windowMs,
    });
    return {
      allowed: true,
      remaining: config.limit - 1,
      resetIn: config.windowMs,
    };
  }

  if (record.count >= config.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: record.resetTime - now,
    };
  }

  record.count++;
  return {
    allowed: true,
    remaining: config.limit - record.count,
    resetIn: record.resetTime - now,
  };
}

export function withRateLimit<T>(
  identifier: string,
  handler: () => T,
  config?: RateLimitConfig,
): T | { error: string; status: number } {
  const result = checkRateLimit(identifier, config);

  if (!result.allowed) {
    return {
      error: "Rate limit exceeded",
      status: 429,
    };
  }

  return handler();
}
