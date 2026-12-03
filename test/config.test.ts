import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadConfig } from '../src/config.ts';

test('uses safe defaults when nothing is set', () => {
  assert.deepEqual(loadConfig({}), { host: '127.0.0.1', port: 3000 });
});

const valid: Array<[string, string, number]> = [
  ['a regular port', '8080', 8080],
  ['port 0 (pick any free port)', '0', 0],
  ['the highest port', '65535', 65535],
];

for (const [name, raw, expected] of valid) {
  test(`accepts ${name}`, () => {
    assert.equal(loadConfig({ PORT: raw }).port, expected);
  });
}

const invalidPorts: Array<[string, string]> = [
  ['empty (Number would give 0)', ''],
  ['spaces (Number would give 80)', ' 80'],
  ['scientific notation (Number would give 1000)', '1e3'],
  ['trailing letters (parseInt would give 3000)', '3000abc'],
  ['a decimal', '80.5'],
  ['a negative number', '-1'],
  ['above 65535', '65536'],
  ['a word', 'abc'],
];

for (const [name, raw] of invalidPorts) {
  test(`rejects PORT ${name}`, () => {
    assert.throws(() => loadConfig({ PORT: raw }), /Invalid PORT/);
  });
}

test('accepts IPv4, IPv6 and hostnames as HOST', () => {
  for (const host of ['0.0.0.0', '::1', 'localhost', 'api.example.com']) {
    assert.equal(loadConfig({ HOST: host }).host, host);
  }
});

test('rejects an empty or malformed HOST', () => {
  for (const host of ['', ' ', 'local host', 'http://localhost']) {
    assert.throws(() => loadConfig({ HOST: host }), /Invalid HOST/);
  }
});
