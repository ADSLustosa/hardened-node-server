import { createServer, type IncomingMessage, type Server } from 'node:http';
import { readJsonBody } from './body.ts';
import { parseCookies, serializeCookie } from './cookies.ts';
import { sendJson, sendNoContent } from './http.ts';
import { createNoteStore, parseNoteInput } from './notes.ts';
import { createRouter } from './router.ts';
import { applySecurityHeaders } from './security.ts';
import { createSessionStore, SESSION_COOKIE, SESSION_TTL_SECONDS } from './sessions.ts';

function sessionIdFrom(req: IncomingMessage): string | undefined {
  return parseCookies(req.headers.cookie).get(SESSION_COOKIE);
}

export function createApp(): Server {
  const router = createRouter();
  const notes = createNoteStore();
  const sessions = createSessionStore();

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

  return createServer((req, res) => {
    applySecurityHeaders(res);
    void router.handle(req, res);
  });
}
