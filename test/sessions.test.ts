import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSessionStore } from '../src/sessions.ts';

describe('session store', () => {
  it('creates 43-character base64url ids that never repeat', () => {
    const store = createSessionStore();
    const ids = new Set(Array.from({ length: 100 }, () => store.create()));

    assert.equal(ids.size, 100);
    for (const id of ids) {
      assert.match(id, /^[A-Za-z0-9_-]{43}$/);
    }
  });

  it('expires a session exactly at the end of its TTL', () => {
    let now = 1_000_000;
    const store = createSessionStore({ ttlSeconds: 60, now: () => now });
    const id = store.create();

    now += 59_999;
    assert.equal(store.isActive(id), true);

    now += 1;
    assert.equal(store.isActive(id), false);
  });

  it('rejects ids with the wrong format', () => {
    const store = createSessionStore();

    assert.equal(store.isActive(undefined), false);
    assert.equal(store.isActive('short'), false);
    assert.equal(store.isActive('x'.repeat(5000)), false);
  });

  it('destroys a session on demand', () => {
    const store = createSessionStore();
    const id = store.create();

    store.destroy(id);
    assert.equal(store.isActive(id), false);
  });
});
