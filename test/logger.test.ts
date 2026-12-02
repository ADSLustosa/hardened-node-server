import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLogger, type Logger } from '../src/logger.ts';
import { parseLogLine } from './helpers.ts';

const FIXED_NOW = Date.UTC(2026, 11, 2, 12, 0, 0);

function capture(): { lines: string[]; logger: Logger } {
  const lines: string[] = [];
  return { lines, logger: createLogger((line) => lines.push(line), () => FIXED_NOW) };
}

test('writes one JSON object per entry with time, level and message', () => {
  const { lines, logger } = capture();
  logger.info('request', { status: 200 });
  logger.error('unhandled_error');

  assert.equal(lines.length, 2);
  assert.deepEqual(parseLogLine(lines[0] ?? ''), {
    status: 200,
    time: '2026-12-02T12:00:00.000Z',
    level: 'info',
    msg: 'request',
  });
  assert.equal(parseLogLine(lines[1] ?? '').level, 'error');
});

test('fields cannot overwrite time, level or message', () => {
  const { lines, logger } = capture();
  logger.info('request', { level: 'error', msg: 'forged', time: 'yesterday' });

  const entry = parseLogLine(lines[0] ?? '');
  assert.equal(entry.level, 'info');
  assert.equal(entry.msg, 'request');
  assert.equal(entry.time, '2026-12-02T12:00:00.000Z');
});

test('a newline inside a field cannot forge a second log line', () => {
  const { lines, logger } = capture();
  logger.info('request', { path: '/x\n{"level":"error","msg":"forged"}' });

  assert.equal(lines.length, 1);
  assert.ok(!lines[0]?.includes('\n'));
  assert.equal(parseLogLine(lines[0] ?? '').path, '/x\n{"level":"error","msg":"forged"}');
});
