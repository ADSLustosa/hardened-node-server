import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createMemoryLogger, startTestServer, waitFor, type TestServer } from './helpers.ts';

const { logger, entries } = createMemoryLogger();
let server: TestServer;

before(async () => {
  server = await startTestServer({ logger });
});

after(async () => {
  await server.close();
});

beforeEach(() => {
  entries.length = 0;
});

test('each request is logged once with method, path, status and duration', async () => {
  await fetch(`${server.baseUrl}/health`);
  await waitFor(() => entries.length === 1);

  const [entry] = entries;
  assert.ok(entry !== undefined);
  assert.equal(entry.level, 'info');
  assert.equal(entry.msg, 'request');
  assert.equal(entry.method, 'GET');
  assert.equal(entry.path, '/health');
  assert.equal(entry.status, 200);
  assert.equal(typeof entry.durationMs, 'number');
});

test('the query string never reaches the log', async () => {
  await fetch(`${server.baseUrl}/health?token=s3cr3t`);
  await waitFor(() => entries.length === 1);

  assert.equal(entries[0]?.path, '/health');
  assert.ok(!JSON.stringify(entries).includes('s3cr3t'));
});

test('error responses are logged with their status', async () => {
  await fetch(`${server.baseUrl}/missing`);
  await waitFor(() => entries.length === 1);

  assert.equal(entries[0]?.status, 404);
});
