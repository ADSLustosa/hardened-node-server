import { createServer, type IncomingMessage, type Server } from 'node:http';
import { performance } from 'node:perf_hooks';
import { readJsonBody } from './body.ts';
import { parseCookies, serializeCookie } from './cookies.ts';
import { pathOf, sendJson, sendNoContent } from './http.ts';
import { createLogger, type Logger } from './logger.ts';
import { createNoteStore, parseNoteInput } from './notes.ts';
import { createRateLimiter, DEFAULT_RATE_LIMIT, type RateLimitOptions } from './rate-limit.ts';
import { createRouter } from './router.ts';
import { applySecurityHeaders } from './security.ts';
import { createSessionStore, SESSION_COOKIE, SESSION_TTL_SECONDS } from './sessions.ts';

export interface ServerLimits {
  headersTimeoutMs: number;
  requestTimeoutMs: number;
  keepAliveTimeoutMs: number;
  checkIntervalMs: number;
  maxHeaderBytes: number;
  maxConnections: number;
}

export const DEFAULT_SERVER_LIMITS: ServerLimits = {
  headersTimeoutMs: 10_000,
  requestTimeoutMs: 30_000,
  keepAliveTimeoutMs: 5_000,
  checkIntervalMs: 1_000,
  maxHeaderBytes: 8 * 1024,
  maxConnections: 1_000,
};

export interface AppOptions {
  rateLimit?: RateLimitOptions;
  now?: () => number;
  logger?: Logger;
  limits?: Partial<ServerLimits>;
}

function sessionIdFrom(req: IncomingMessage): string | undefined {
  return parseCookies(req.headers.cookie).get(SESSION_COOKIE);
}

export function createApp(options: AppOptions = {}): Server {
  const logger = options.logger ?? createLogger();
  const limits: ServerLimits = { ...DEFAULT_SERVER_LIMITS, ...options.limits };
  const router = createRouter(logger);
  const notes = createNoteStore();
  const sessions = createSessionStore();
  const limiter = createRateLimiter({
    ...(options.rateLimit ?? DEFAULT_RATE_LIMIT),
    ...(options.now === undefined ? {} : { now: options.now }),
  });

  router.add('GET', '/health', (_req, res) => {
    sendJson(res, 200, { status: 'ok' });
  });

  router.add('GET', '/notes', (_req, res) => {
    sendJson(res, 200, notes.list());
  });

  router.add('POST', '/notes', async (req, res) => {
    const input = parseNoteInput(await readJsonBody(req));
    sendJson(res, 201, notes.create(input));
  });

  router.add('GET', '/session', (req, res) => {
    sendJson(res, 200, { active: sessions.isActive(sessionIdFrom(req)) });
  });

  router.add('POST', '/session', (req, res) => {
    sessions.destroy(sessionIdFrom(req));
    const id = sessions.create();
    res.setHeader('Set-Cookie', serializeCookie(SESSION_COOKIE, id, SESSION_TTL_SECONDS));
    sendJson(res, 201, { active: true });
  });

  router.add('DELETE', '/session', (req, res) => {
    sessions.destroy(sessionIdFrom(req));
    res.setHeader('Set-Cookie', serializeCookie(SESSION_COOKIE, '', 0));
    sendNoContent(res);
  });

  const server = createServer(
    {
      headersTimeout: limits.headersTimeoutMs,
      requestTimeout: limits.requestTimeoutMs,
      connectionsCheckingInterval: limits.checkIntervalMs,
      maxHeaderSize: limits.maxHeaderBytes,
    },
    (req, res) => {
      const startedAt = performance.now();
      res.once('finish', () => {
        logger.info('request', {
          method: req.method ?? 'UNKNOWN',
          path: pathOf(req.url),
          status: res.statusCode,
          durationMs: Math.round(performance.now() - startedAt),
        });
      });

      applySecurityHeaders(res);

      const verdict = limiter.take(req.socket.remoteAddress ?? 'unknown');
      if (!verdict.allowed) {
        res.setHeader('Retry-After', String(verdict.retryAfterSeconds));
        sendJson(res, 429, { error: 'Too Many Requests' });
        return;
      }

      void router.handle(req, res);
    },
  );

  server.keepAliveTimeout = limits.keepAliveTimeoutMs;
  server.maxConnections = limits.maxConnections;

  return server;
}
