import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { startTestServer, type TestServer } from './helpers.ts';

const JSON_TYPE = 'application/json; charset=utf-8';
const MAX_BODY_BYTES = 16 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

let server: TestServer;

before(async () => {
  server = await startTestServer();
});

after(async () => {
  await server.close();
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function postNote(body: string, contentType = 'application/json'): Promise<Response> {
  return fetch(`${server.baseUrl}/notes`, {
    method: 'POST',
    headers: { 'content-type': contentType },
    body,
  });
}

describe('POST /notes', () => {
  it('creates a note and returns it with 201', async () => {
    const res = await postNote(JSON.stringify({ title: 'First', content: 'Hello' }));

    assert.equal(res.status, 201);
    assert.equal(res.headers.get('content-type'), JSON_TYPE);

    const note: unknown = await res.json();
    assert.ok(isRecord(note));
    assert.match(String(note.id), UUID);
    assert.equal(note.title, 'First');
    assert.equal(note.content, 'Hello');
  });

  it('accepts a charset parameter in Content-Type', async () => {
    const res = await postNote(JSON.stringify({ title: 'With charset' }), 'application/json; charset=utf-8');

    assert.equal(res.status, 201);
    await res.body?.cancel();
  });

  it('rejects a non-JSON media type with 415', async () => {
    const res = await postNote('title=First', 'application/x-www-form-urlencoded');

    assert.equal(res.status, 415);
    assert.deepEqual(await res.json(), { error: 'Unsupported Media Type' });
  });

  it('rejects malformed JSON with 400 without parser details', async () => {
    const res = await postNote('{"title":');

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: 'Invalid JSON' });
  });

  it('rejects a body larger than 16 KiB with 413', async () => {
    const res = await postNote(JSON.stringify({ title: 'Big', content: 'x'.repeat(MAX_BODY_BYTES) }));

    assert.equal(res.status, 413);
    assert.deepEqual(await res.json(), { error: 'Payload Too Large' });
  });

  it('rejects a note without a valid title with 400', async () => {
    const res = await postNote(JSON.stringify({ content: 'No title' }));

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: 'Invalid note' });
  });

  it('rejects unknown fields with 400 (no mass assignment)', async () => {
    const res = await postNote(JSON.stringify({ title: 'Sneaky', isAdmin: true }));

    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: 'Invalid note' });
  });
});

describe('GET /notes', () => {
  it('lists the notes that were created', async () => {
    const created = await postNote(JSON.stringify({ title: 'Listed' }));
    await created.body?.cancel();

    const res = await fetch(`${server.baseUrl}/notes`);

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), JSON_TYPE);

    const notes: unknown = await res.json();
    assert.ok(Array.isArray(notes));
    assert.ok(notes.some((note) => isRecord(note) && note.title === 'Listed'));
  });
});

describe('unsupported method on /notes', () => {
  it('responds 405 and lists the allowed methods', async () => {
    const res = await fetch(`${server.baseUrl}/notes`, { method: 'PUT' });

    assert.equal(res.status, 405);
    assert.equal(res.headers.get('allow'), 'GET, POST, HEAD');
    await res.body?.cancel();
  });
});
