import { Buffer } from 'node:buffer';
import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { HttpError } from './errors.ts';
import type { Logger } from './logger.ts';

export function sendJson(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);

  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

export function pathOf(url: string | undefined): string {
  const raw = url ?? '/';
  const queryStart = raw.indexOf('?');
  return queryStart === -1 ? raw : raw.slice(0, queryStart);
}

export function sendError(
  req: IncomingMessage,
  res: ServerResponse,
  error: unknown,
  logger: Logger,
): void {
  const where = { method: req.method ?? 'UNKNOWN', path: pathOf(req.url) };

  if (res.destroyed) {
    logger.info('request_aborted', where);
    return;
  }

  if (res.headersSent) {
    logger.error('error_after_headers_sent', { ...where, error: describe(error) });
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

  const requestId = randomUUID();
  logger.error('unhandled_error', { ...where, requestId, error: describe(error) });
  sendJson(res, 500, { error: 'Internal Server Error', requestId });
}

function describe(error: unknown): string {
  return error instanceof Error ? (error.stack ?? error.message) : String(error);
}

export function sendNoContent(res: ServerResponse): void {
  res.writeHead(204);
  res.end();
}
