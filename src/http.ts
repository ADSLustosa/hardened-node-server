import { Buffer } from 'node:buffer';
import type { ServerResponse } from 'node:http';

export function sendJson(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);

  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}
