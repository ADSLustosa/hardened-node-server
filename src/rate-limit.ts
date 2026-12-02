export interface RateLimitOptions {
  capacity: number;
  refillPerSecond: number;
}

export interface RateLimiterOptions extends RateLimitOptions {
  now?: () => number;
  maxClients?: number;
}

export interface RateLimitVerdict {
  allowed: boolean;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  take(key: string): RateLimitVerdict;
  size(): number;
}

interface Bucket {
  tokens: number;
  updatedAt: number;
}

export const DEFAULT_RATE_LIMIT: Readonly<RateLimitOptions> = { capacity: 60, refillPerSecond: 10 };

const DEFAULT_MAX_CLIENTS = 10_000;

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const { capacity, refillPerSecond } = options;
  if (!Number.isFinite(capacity) || capacity < 1 || !Number.isFinite(refillPerSecond) || refillPerSecond <= 0) {
    throw new Error('invalid rate limit');
  }

  const now = options.now ?? Date.now;
  const maxClients = options.maxClients ?? DEFAULT_MAX_CLIENTS;
  const buckets = new Map<string, Bucket>();

  function refill(bucket: Bucket, at: number): void {
    const elapsedSeconds = Math.max(0, at - bucket.updatedAt) / 1000;
    bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSeconds * refillPerSecond);
    bucket.updatedAt = at;
  }

  function makeRoom(at: number): void {
    for (const [key, bucket] of buckets) {
      refill(bucket, at);
      if (bucket.tokens >= capacity) {
        buckets.delete(key);
      }
    }

    while (buckets.size >= maxClients) {
      const oldest = buckets.keys().next();
      if (oldest.done === true) {
        break;
      }
      buckets.delete(oldest.value);
    }
  }

  return {
    take(key) {
      const at = now();
      let bucket = buckets.get(key);

      if (bucket === undefined) {
        if (buckets.size >= maxClients) {
          makeRoom(at);
        }
        bucket = { tokens: capacity, updatedAt: at };
        buckets.set(key, bucket);
      } else {
        refill(bucket, at);
      }

      if (bucket.tokens >= 1) {
        bucket.tokens -= 1;
        return { allowed: true, retryAfterSeconds: 0 };
      }

      return { allowed: false, retryAfterSeconds: Math.ceil((1 - bucket.tokens) / refillPerSecond) };
    },
    size: () => buckets.size,
  };
}
