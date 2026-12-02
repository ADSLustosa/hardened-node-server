import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { startTestServer, type TestServer } from './helpers.ts';

const CAPACITY = 3;

let now = 0;
let server: TestServer;

before(async () => {
  server = await startTestServer({ rateLimit: { capacity: CAPACITY, refillPerSecond: 1 }, now: () => now });
});

after(async () => {
  await server.close();
});

beforeEach(() => {
  now += 60_000;
});

async function statusOf(path: string): Promise<number> {
  const res = await fetch(`${server.baseUrl}${path}`);
  await res.body?.cancel();
  return res.status;
}

async function exhaust(path: string, expected: number): Promise<void> {
  for (let i = 1; i <= CAPACITY; i += 1) {
    assert.equal(await statusOf(path), expected, `request ${i} of the burst`);
  }
}

describe('rate limiting per client', () => {
  it('allows a burst up to the capacity, then answers 429 with Retry-After', async () => {
    await exhaust('/health', 200);

    const res = await fetch(`${server.baseUrl}/health`);

    assert.equal(res.status, 429);
    assert.equal(res.headers.get('retry-after'), '1');
    assert.equal(res.headers.get('content-security-policy'), "default-src 'none'; frame-ancestors 'none'");
    assert.deepEqual(await res.json(), { error: 'Too Many Requests' });
  });

  it('refills tokens as time passes', async () => {
    await exhaust('/health', 200);
    assert.equal(await statusOf('/health'), 429);

    now += 1_000;

    assert.equal(await statusOf('/health'), 200);
    assert.equal(await statusOf('/health'), 429);
  });

  it('limits unknown paths too, so 404 is not a way around it', async () => {
    await exhaust('/does-not-exist', 404);

    assert.equal(await statusOf('/does-not-exist'), 429);
  });
});
