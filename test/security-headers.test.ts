import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { startTestServer, type TestServer } from './helpers.ts';

const EXPECTED_HEADERS: Readonly<Record<string, string>> = {
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cross-origin-resource-policy': 'same-origin',
  'cache-control': 'no-store',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
};

interface Case {
  name: string;
  path: string;
  init: RequestInit;
  status: number;
}

const CASES: readonly Case[] = [
  { name: 'GET /health', path: '/health', init: {}, status: 200 },
  { name: 'HEAD /health', path: '/health', init: { method: 'HEAD' }, status: 200 },
  { name: 'GET /notes', path: '/notes', init: {}, status: 200 },
  { name: 'unknown path', path: '/does-not-exist', init: {}, status: 404 },
  { name: 'unsupported method', path: '/health', init: { method: 'DELETE' }, status: 405 },
  {
    name: 'wrong media type',
    path: '/notes',
    init: { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'hello' },
    status: 415,
  },
  {
    name: 'body too large',
    path: '/notes',
    init: { method: 'POST', headers: { 'content-type': 'application/json' }, body: 'x'.repeat(17 * 1024) },
    status: 413,
  },
];

let server: TestServer;

before(async () => {
  server = await startTestServer();
});

after(async () => {
  await server.close();
});

for (const testCase of CASES) {
  describe(`${testCase.name} (${testCase.status})`, () => {
    it('sends every security header', async () => {
      const res = await fetch(`${server.baseUrl}${testCase.path}`, testCase.init);
      await res.body?.cancel();

      assert.equal(res.status, testCase.status);
      for (const [name, value] of Object.entries(EXPECTED_HEADERS)) {
        assert.equal(res.headers.get(name), value, `${name} missing or wrong on ${testCase.name}`);
      }
    });
  });
}
