import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { performance } from 'node:perf_hooks';
import { test } from 'node:test';
import { closeGracefully } from '../src/shutdown.ts';
import { rawRequest } from './helpers.ts';

async function listening(): Promise<{ server: Server; baseUrl: string }> {
  const server = createServer((req, res) => {
    req.resume();
    req.on('end', () => res.end('ok'));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address !== null && typeof address === 'object');
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
}

const STALLED_UPLOAD = 'POST / HTTP/1.1\r\nHost: localhost\r\nContent-Length: 10\r\n\r\nabc';

test('an idle server closes at once without forcing', async () => {
  const { server, baseUrl } = await listening();
  await fetch(baseUrl);

  assert.deepEqual(await closeGracefully(server, 5_000), { forced: false });
});

test('new connections are refused once shutdown starts', async () => {
  const { server, baseUrl } = await listening();
  const closing = closeGracefully(server, 5_000);

  await assert.rejects(fetch(baseUrl));
  await closing;
});

test('a request that never finishes is cut off at the deadline', async () => {
  const { server, baseUrl } = await listening();
  const stalled = rawRequest(baseUrl, STALLED_UPLOAD);
  await new Promise((resolve) => setTimeout(resolve, 50));

  const startedAt = performance.now();
  assert.deepEqual(await closeGracefully(server, 100), { forced: true });
  const elapsed = performance.now() - startedAt;

  assert.ok(elapsed >= 90 && elapsed < 1_000, `took ${elapsed} ms`);
  assert.equal((await stalled).response, '');
});

test('closing a server that is not listening rejects', async () => {
  const server = createServer();
  await assert.rejects(closeGracefully(server, 100), { code: 'ERR_SERVER_NOT_RUNNING' });
});
