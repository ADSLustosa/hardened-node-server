import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { createInterface } from 'node:readline';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseLogLine, rawRequest, type LogEntry } from './helpers.ts';

const SERVER_ENTRY = fileURLToPath(new URL('../src/server.ts', import.meta.url));

interface RunningServer {
  child: ChildProcessWithoutNullStreams;
  entries: LogEntry[];
  exited: Promise<number | null>;
  nextEntry(msg: string): Promise<LogEntry>;
}

function isJson(line: string): boolean {
  try {
    JSON.parse(line);
    return true;
  } catch {
    return false;
  }
}

function startServerProcess(env: Record<string, string>, signal: AbortSignal): RunningServer {
  const child = spawn(process.execPath, [SERVER_ENTRY], {
    env: { PATH: process.env.PATH ?? '', ...env },
    signal,
  });
  child.on('error', () => {});
  const entries: LogEntry[] = [];
  const waiters: Array<() => void> = [];

  createInterface({ input: child.stdout }).on('line', (line) => {
    entries.push(isJson(line) ? parseLogLine(line) : { msg: 'not_json', raw: line });
    for (const wake of waiters.splice(0)) {
      wake();
    }
  });

  const exited = new Promise<number | null>((resolve) => child.once('close', resolve));

  async function nextEntry(msg: string): Promise<LogEntry> {
    for (;;) {
      const found = entries.find((entry) => entry.msg === msg);
      if (found !== undefined) {
        return found;
      }
      await new Promise<void>((resolve) => waiters.push(resolve));
    }
  }

  return { child, entries, exited, nextEntry };
}

test('the server logs where it listens as JSON and serves requests', { timeout: 5_000 }, async (t) => {
  const server = startServerProcess({ HOST: '127.0.0.1', PORT: '0' }, t.signal);
  try {
    const listening = await server.nextEntry('server_listening');
    assert.equal(listening.host, '127.0.0.1');
    assert.equal(typeof listening.port, 'number');

    const res = await fetch(`http://127.0.0.1:${String(listening.port)}/health`);
    assert.equal(res.status, 200);
  } finally {
    server.child.kill('SIGKILL');
    await server.exited;
  }
});

test('SIGTERM lets in-flight requests finish, then exits with code 0', { timeout: 5_000 }, async (t) => {
  const server = startServerProcess({ HOST: '127.0.0.1', PORT: '0' }, t.signal);
  const { port } = await server.nextEntry('server_listening');
  const baseUrl = `http://127.0.0.1:${String(port)}`;

  const body = JSON.stringify({ title: 'in flight' });
  const inFlight = rawRequest(
    baseUrl,
    `POST /notes HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: ${String(Buffer.byteLength(body))}\r\n\r\n${body.slice(0, 5)}`,
    { afterMs: 200, payload: body.slice(5) },
  );

  await new Promise((resolve) => setTimeout(resolve, 50));
  server.child.kill('SIGTERM');

  const { response } = await inFlight;
  assert.match(response, /^HTTP\/1\.1 201 /);
  assert.equal(await server.exited, 0);

  const complete = await server.nextEntry('shutdown_complete');
  assert.equal(complete.forced, false);
  assert.ok(server.entries.some((entry) => entry.msg === 'shutdown_started' && entry.signal === 'SIGTERM'));
});

test('an invalid PORT stops the server at startup with exit code 1', { timeout: 5_000 }, async (t) => {
  const server = startServerProcess({ PORT: '3000abc' }, t.signal);

  assert.equal(await server.exited, 1);
  const failure = await server.nextEntry('invalid_config');
  assert.equal(failure.level, 'error');
  assert.match(String(failure.error), /PORT/);
});
