export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSec: number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

export type RateLimiterOptions = {
  windowMs: number;
  max: number;
  maxKeys?: number;
};

/**
 * In-memory fixed-window limiter. Counters live in the current process only:
 * they are not shared across Vercel isolates and reset on cold start.
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const buckets = new Map<string, Bucket>();
  const maxKeys = options.maxKeys ?? 10_000;

  function prune(now: number): void {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    if (buckets.size <= maxKeys) return;
    const overflow = buckets.size - maxKeys;
    const keys = buckets.keys();
    for (let i = 0; i < overflow; i += 1) {
      const next = keys.next();
      if (next.done) break;
      buckets.delete(next.value);
    }
  }

  return {
    take(key: string, now = Date.now()): RateLimitResult {
      prune(now);
      const current = buckets.get(key);
      if (!current || current.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + options.windowMs });
        return {
          allowed: true,
          limit: options.max,
          remaining: Math.max(0, options.max - 1),
          retryAfterSec: Math.ceil(options.windowMs / 1000),
        };
      }
      current.count += 1;
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      if (current.count > options.max) {
        return {
          allowed: false,
          limit: options.max,
          remaining: 0,
          retryAfterSec,
        };
      }
      return {
        allowed: true,
        limit: options.max,
        remaining: Math.max(0, options.max - current.count),
        retryAfterSec,
      };
    },
  };
}

export const PAGE_RATE_LIMIT = { windowMs: 60_000, max: 2000 } as const;
export const API_RATE_LIMIT = { windowMs: 60_000, max: 120 } as const;

export const pageRateLimiter = createRateLimiter(PAGE_RATE_LIMIT);
export const apiRateLimiter = createRateLimiter(API_RATE_LIMIT);

export function clientRateLimitKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headers.get("x-real-ip")?.trim();
  return forwarded || realIp || "local";
}
