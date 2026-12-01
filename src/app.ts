import { createServer, type Server } from 'node:http';
import { readJsonBody } from './body.ts';
import { sendJson } from './http.ts';
import { createNoteStore, parseNoteInput } from './notes.ts';
import { createRouter } from './router.ts';
import { applySecurityHeaders } from './security.ts';

export function createApp(): Server {
  const router = createRouter();
  const notes = createNoteStore();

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

  return createServer((req, res) => {
    applySecurityHeaders(res);
    void router.handle(req, res);
  });
}
