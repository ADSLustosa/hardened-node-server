import assert from 'node:assert/strict';
import { connect, type Socket } from 'node:net';
import { after, before, test } from 'node:test';
import { createMemoryLogger, rawRequest, startTestServer, waitFor, type TestServer } from './helpers.ts';

const { logger, entries } = createMemoryLogger();
let server: TestServer;

before(async () => {
  server = await startTestServer({
    logger,
    limits: { headersTimeoutMs: 100, requestTimeoutMs: 200, checkIntervalMs: 20 },
  });
});

after(async () => {
  await server.close();
});

test('a client that never finishes its headers gets 408 and is disconnected', { timeout: 2_000 }, async () => {
  const { response, elapsedMs } = await rawRequest(
    server.baseUrl,
    'GET /health HTTP/1.1\r\nHost: localhost\r\n',
  );

  assert.match(response, /^HTTP\/1\.1 408 /);
  assert.ok(elapsedMs < 1_000, `took ${elapsedMs} ms`);
});

test('a client that trickles its body gets 408 and is disconnected', { timeout: 2_000 }, async () => {
  entries.length = 0;
  const { response, elapsedMs } = await rawRequest(
    server.baseUrl,
    'POST /notes HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: 100\r\n\r\n{"ti',
  );

  assert.match(response, /^HTTP\/1\.1 408 /);
  assert.ok(elapsedMs < 1_000, `took ${elapsedMs} ms`);
  await waitFor(() => entries.some((entry) => entry.msg === 'request_aborted'));
  assert.ok(!entries.some((entry) => entry.level === 'error'));
});

test('headers larger than 8 KiB are rejected with 431', { timeout: 2_000 }, async () => {
  const { response } = await rawRequest(
    server.baseUrl,
    `GET /health HTTP/1.1\r\nHost: localhost\r\nX-Padding: ${'a'.repeat(9 * 1024)}\r\n\r\n`,
  );

  assert.match(response, /^HTTP\/1\.1 431 /);
});

test('connections above the limit are dropped without a response', { timeout: 2_000 }, async () => {
  const limited = await startTestServer({ limits: { maxConnections: 2 } });
  const { hostname, port } = new URL(limited.baseUrl);
  const held = await Promise.all(
    [1, 2].map(
      () =>
        new Promise<Socket>((resolve) => {
          const socket = connect(Number(port), hostname, () => resolve(socket));
        }),
    ),
  );

  try {
    const { response } = await rawRequest(limited.baseUrl, 'GET /health HTTP/1.1\r\nHost: localhost\r\n\r\n');
    assert.equal(response, '');
  } finally {
    for (const socket of held) {
      socket.destroy();
    }
    await limited.close();
  }
});

test('a chunked body over 16 KiB without Content-Length gets 413', { timeout: 2_000 }, async () => {
  const chunk = 'a'.repeat(4 * 1024);
  const chunks = Array.from({ length: 5 }, () => `${chunk.length.toString(16)}\r\n${chunk}\r\n`).join('');
  const { response } = await rawRequest(
    server.baseUrl,
    `POST /notes HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nTransfer-Encoding: chunked\r\n\r\n${chunks}0\r\n\r\n`,
  );

  assert.match(response, /^HTTP\/1\.1 413 /);
  assert.match(response, /\r\nConnection: close\r\n/i);
});
