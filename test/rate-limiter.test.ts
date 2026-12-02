import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createRateLimiter } from '../src/rate-limit.ts';

describe('token bucket', () => {
  it('allows the whole capacity at once, then refuses', () => {
    const limiter = createRateLimiter({ capacity: 2, refillPerSecond: 1, now: () => 0 });

    assert.equal(limiter.take('a').allowed, true);
    assert.equal(limiter.take('a').allowed, true);
    assert.deepEqual(limiter.take('a'), { allowed: false, retryAfterSeconds: 1 });
  });

  it('refills at the configured rate but never above the capacity', () => {
    let now = 0;
    const limiter = createRateLimiter({ capacity: 2, refillPerSecond: 1, now: () => now });
    limiter.take('a');
    limiter.take('a');

    now += 10_000;

    assert.equal(limiter.take('a').allowed, true);
    assert.equal(limiter.take('a').allowed, true);
    assert.equal(limiter.take('a').allowed, false);
  });

  it('rounds Retry-After up to whole seconds', () => {
    let now = 0;
    const limiter = createRateLimiter({ capacity: 1, refillPerSecond: 0.5, now: () => now });
    limiter.take('a');

    assert.equal(limiter.take('a').retryAfterSeconds, 2);

    now += 1_000;
    assert.equal(limiter.take('a').retryAfterSeconds, 1);
  });

  it('keeps a separate bucket for each client', () => {
    const limiter = createRateLimiter({ capacity: 1, refillPerSecond: 1, now: () => 0 });

    assert.equal(limiter.take('a').allowed, true);
    assert.equal(limiter.take('a').allowed, false);
    assert.equal(limiter.take('b').allowed, true);
  });

  it('never tracks more clients than the limit', () => {
    let now = 0;
    const limiter = createRateLimiter({ capacity: 1, refillPerSecond: 1, maxClients: 2, now: () => now });

    for (const key of ['a', 'b', 'c', 'd', 'e']) {
      limiter.take(key);
      now += 100;
      assert.ok(limiter.size() <= 2, `size ${limiter.size()} after ${key}`);
    }
  });

  it('rejects invalid limits', () => {
    assert.throws(() => createRateLimiter({ capacity: 0, refillPerSecond: 1 }));
    assert.throws(() => createRateLimiter({ capacity: 1, refillPerSecond: 0 }));
    assert.throws(() => createRateLimiter({ capacity: Number.NaN, refillPerSecond: 1 }));
  });
});
