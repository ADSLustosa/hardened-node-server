import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import { HttpError } from '../src/errors.ts';
import { createRouter } from '../src/router.ts';
import { createMemoryLogger } from './helpers.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const { logger, entries } = createMemoryLogger();
let server: Server;
let baseUrl: string;

before(async () => {
  const router = createRouter(logger);
  router.add('GET', '/boom', () => {
    throw new Error('db password=hunter2');
  });
  router.add('GET', '/conflict', () => {
    throw new HttpError(409, 'Conflict');
  });

  server = createServer((req, res) => void router.handle(req, res));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address !== null && typeof address === 'object');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  server.closeAllConnections();
  await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
});

beforeEach(() => {
  entries.length = 0;
});

async function jsonOf(res: Response): Promise<Record<string, unknown>> {
  const data: unknown = await res.json();
  assert.ok(typeof data === 'object' && data !== null && !Array.isArray(data));
  return Object.fromEntries(Object.entries(data));
}

test('an unexpected error returns a generic 500 with a request id', async () => {
  const res = await fetch(`${baseUrl}/boom`);
  const body = await jsonOf(res);

  assert.equal(res.status, 500);
  assert.equal(body.error, 'Internal Server Error');
  assert.match(String(body.requestId), UUID);
  assert.ok(!JSON.stringify(body).includes('hunter2'));
});

test('the request id matches the error log entry', async () => {
  const body = await jsonOf(await fetch(`${baseUrl}/boom`));

  const errors = entries.filter((entry) => entry.level === 'error');
  const [entry] = errors;
  assert.equal(errors.length, 1);
  assert.ok(entry !== undefined);
  assert.equal(entry.msg, 'unhandled_error');
  assert.equal(entry.requestId, body.requestId);
  assert.equal(entry.method, 'GET');
  assert.equal(entry.path, '/boom');
  assert.match(String(entry.error), /hunter2/);
});

test('expected HTTP errors keep their status and are not logged as errors', async () => {
  const res = await fetch(`${baseUrl}/conflict`);

  assert.equal(res.status, 409);
  assert.deepEqual(await jsonOf(res), { error: 'Conflict' });
  assert.equal(entries.length, 0);
});
