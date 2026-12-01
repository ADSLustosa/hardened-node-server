import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseCookies, serializeCookie } from '../src/cookies.ts';

describe('parseCookies', () => {
  it('parses name=value pairs separated by semicolons', () => {
    assert.deepEqual([...parseCookies('a=1; b=two')], [['a', '1'], ['b', 'two']]);
  });

  it('skips pairs without "=" or with an empty name', () => {
    assert.deepEqual([...parseCookies('garbage; =x; c=3')], [['c', '3']]);
  });

  it('skips names that are not valid tokens', () => {
    assert.deepEqual([...parseCookies('bad name=1; "q"=2; ok=3')], [['ok', '3']]);
  });

  it('keeps the first occurrence of a repeated name', () => {
    assert.equal(parseCookies('sid=first; sid=second').get('sid'), 'first');
  });

  it('returns nothing for a missing or oversized header', () => {
    assert.equal(parseCookies(undefined).size, 0);
    assert.equal(parseCookies(`a=${'x'.repeat(4096)}`).size, 0);
  });
});

describe('serializeCookie', () => {
  it('always adds the hardened attributes', () => {
    assert.equal(
      serializeCookie('__Host-sid', 'abc_DEF-123', 1800),
      '__Host-sid=abc_DEF-123; Path=/; Max-Age=1800; HttpOnly; Secure; SameSite=Strict',
    );
  });

  it('refuses values that could inject attributes', () => {
    assert.throws(() => serializeCookie('__Host-sid', 'abc; Domain=evil.example', 1800));
  });

  it('refuses invalid names and negative max-age', () => {
    assert.throws(() => serializeCookie('bad name', 'v', 1800));
    assert.throws(() => serializeCookie('sid', 'v', -1));
  });
});
