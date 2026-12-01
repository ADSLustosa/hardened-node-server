import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { startTestServer, type TestServer } from './helpers.ts';

const SESSION_COOKIE =
  /^__Host-sid=([A-Za-z0-9_-]{43}); Path=\/; Max-Age=1800; HttpOnly; Secure; SameSite=Strict$/;
const CLEARED_COOKIE = '__Host-sid=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict';

let server: TestServer;

before(async () => {
  server = await startTestServer();
});

after(async () => {
  await server.close();
});

function cookieHeaders(cookie?: string): Record<string, string> {
  return cookie === undefined ? {} : { cookie };
}

async function createSession(cookie?: string): Promise<string> {
  const res = await fetch(`${server.baseUrl}/session`, { method: 'POST', headers: cookieHeaders(cookie) });

  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { active: true });

  const id = SESSION_COOKIE.exec(res.headers.get('set-cookie') ?? '')?.[1];
  assert.ok(id !== undefined, 'Set-Cookie missing or not hardened');
  return id;
}

async function sessionState(cookie?: string): Promise<unknown> {
  const res = await fetch(`${server.baseUrl}/session`, { headers: cookieHeaders(cookie) });

  assert.equal(res.status, 200);
  return res.json();
}

describe('POST /session', () => {
  it('creates a session with a hardened __Host- cookie', async () => {
    const id = await createSession();

    assert.deepEqual(await sessionState(`__Host-sid=${id}`), { active: true });
  });

  it('rotates the id when a session already exists (no fixation)', async () => {
    const first = await createSession();
    const second = await createSession(`__Host-sid=${first}`);

    assert.notEqual(second, first);
    assert.deepEqual(await sessionState(`__Host-sid=${first}`), { active: false });
    assert.deepEqual(await sessionState(`__Host-sid=${second}`), { active: true });
  });
});

describe('GET /session', () => {
  it('reports no session without a cookie', async () => {
    assert.deepEqual(await sessionState(), { active: false });
  });

  it('ignores an unknown session id', async () => {
    assert.deepEqual(await sessionState(`__Host-sid=${'A'.repeat(43)}`), { active: false });
  });

  it('ignores malformed and oversized Cookie headers', async () => {
    const hostile = ['garbage', '__Host-sid', '=;=;;', `__Host-sid=${'x'.repeat(5000)}`];

    for (const cookie of hostile) {
      assert.deepEqual(await sessionState(cookie), { active: false }, `cookie: ${cookie.slice(0, 20)}`);
    }
  });
});

describe('DELETE /session', () => {
  it('ends the session on the server and clears the cookie', async () => {
    const id = await createSession();

    const res = await fetch(`${server.baseUrl}/session`, {
      method: 'DELETE',
      headers: cookieHeaders(`__Host-sid=${id}`),
    });

    assert.equal(res.status, 204);
    assert.equal(res.headers.get('set-cookie'), CLEARED_COOKIE);
    assert.equal(await res.text(), '');
    assert.deepEqual(await sessionState(`__Host-sid=${id}`), { active: false });
  });
});

describe('unsupported method on /session', () => {
  it('responds 405 and lists the allowed methods', async () => {
    const res = await fetch(`${server.baseUrl}/session`, { method: 'PUT' });
    await res.body?.cancel();

    assert.equal(res.status, 405);
    assert.equal(res.headers.get('allow'), 'GET, POST, DELETE, HEAD');
  });
});
