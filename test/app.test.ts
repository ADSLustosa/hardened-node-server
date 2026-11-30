import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { startTestServer, type TestServer } from './helpers.ts';

const JSON_TYPE = 'application/json; charset=utf-8';

let server: TestServer;

before(async () => {
  server = await startTestServer();
});

after(async () => {
  await server.close();
});

describe('GET /health', () => {
  it('responds 200 with a JSON body', async () => {
    const res = await fetch(`${server.baseUrl}/health`);

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), JSON_TYPE);
    assert.deepEqual(await res.json(), { status: 'ok' });
  });

  it('ignores the query string', async () => {
    const res = await fetch(`${server.baseUrl}/health?verbose=1`);

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
  });

  it('does not reveal the technology behind the server', async () => {
    const res = await fetch(`${server.baseUrl}/health`);
    await res.body?.cancel();

    assert.equal(res.headers.get('x-powered-by'), null);
  });
});

describe('HEAD /health', () => {
  it('sends the GET headers without a body', async () => {
    const res = await fetch(`${server.baseUrl}/health`, { method: 'HEAD' });

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), JSON_TYPE);
    assert.equal(res.headers.get('content-length'), '15');
    assert.equal(await res.text(), '');
  });
});

describe('unknown path', () => {
  it('responds 404 with a JSON error', async () => {
    const res = await fetch(`${server.baseUrl}/does-not-exist`);

    assert.equal(res.status, 404);
    assert.equal(res.headers.get('content-type'), JSON_TYPE);
    assert.deepEqual(await res.json(), { error: 'Not Found' });
  });
});

describe('known path with an unsupported method', () => {
  it('responds 405 and lists the allowed methods', async () => {
    const res = await fetch(`${server.baseUrl}/health`, { method: 'POST' });

    assert.equal(res.status, 405);
    assert.equal(res.headers.get('allow'), 'GET, HEAD');
    assert.equal(res.headers.get('content-type'), JSON_TYPE);
    assert.deepEqual(await res.json(), { error: 'Method Not Allowed' });
  });
});
