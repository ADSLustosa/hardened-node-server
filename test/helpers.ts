import assert from 'node:assert/strict';
import { connect } from 'node:net';
import { performance } from 'node:perf_hooks';
import { createApp, type AppOptions } from '../src/app.ts';
import type { Logger } from '../src/logger.ts';

const silentLogger: Logger = { info: () => {}, error: () => {} };

export interface TestServer {
  baseUrl: string;
  close(): Promise<void>;
}

export async function startTestServer(options: AppOptions = {}): Promise<TestServer> {
  const server = createApp({ logger: silentLogger, ...options });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  const address = server.address();
  assert.ok(address !== null && typeof address === 'object');

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.closeAllConnections();
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

export interface RawResult {
  response: string;
  elapsedMs: number;
  reset: boolean;
}

export interface FollowUp {
  afterMs: number;
  payload: string;
}

export function rawRequest(baseUrl: string, payload: string, followUp?: FollowUp): Promise<RawResult> {
  const { hostname, port } = new URL(baseUrl);
  const startedAt = performance.now();

  return new Promise((resolve, reject) => {
    const socket = connect(Number(port), hostname, () => {
      socket.write(payload);
      if (followUp !== undefined) {
        setTimeout(() => socket.write(followUp.payload), followUp.afterMs);
      }
    });
    let response = '';
    let reset = false;
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      response += chunk;
    });
    socket.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'ECONNRESET') {
        reset = true;
        return;
      }
      reject(error);
    });
    socket.on('close', () => {
      resolve({ response, elapsedMs: performance.now() - startedAt, reset });
    });
  });
}

export async function waitFor(condition: () => boolean, timeoutMs = 1_000): Promise<void> {
  const deadline = performance.now() + timeoutMs;
  while (!condition()) {
    if (performance.now() > deadline) {
      throw new Error('waitFor: condition not met in time');
    }
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

export type LogEntry = Record<string, unknown>;

export interface MemoryLogger {
  logger: Logger;
  entries: LogEntry[];
}

export function createMemoryLogger(): MemoryLogger {
  const entries: LogEntry[] = [];
  return {
    entries,
    logger: {
      info: (msg, fields = {}) => {
        entries.push({ ...fields, level: 'info', msg });
      },
      error: (msg, fields = {}) => {
        entries.push({ ...fields, level: 'error', msg });
      },
    },
  };
}

export function parseLogLine(line: string): LogEntry {
  const entry: unknown = JSON.parse(line);
  assert.ok(typeof entry === 'object' && entry !== null && !Array.isArray(entry));
  return Object.fromEntries(Object.entries(entry));
}
