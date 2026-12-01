import { Buffer } from 'node:buffer';
import type { ServerResponse } from 'node:http';
import { HttpError } from './errors.ts';

export function sendJson(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);

  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

export function sendError(res: ServerResponse, error: unknown): void {
  if (res.headersSent) {
    res.destroy();
    return;
  }

  if (error instanceof HttpError) {
    if (error.status === 413) {
      res.setHeader('Connection', 'close');
    }
    sendJson(res, error.status, { error: error.message });
    return;
  }

  console.error(error);
  sendJson(res, 500, { error: 'Internal Server Error' });
}

export function sendNoContent(res: ServerResponse): void {
  res.writeHead(204);
  res.end();
}
