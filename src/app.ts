import { createServer, type Server } from 'node:http';
import { sendJson } from './http.ts';
import { createRouter } from './router.ts';

export function createApp(): Server {
  const router = createRouter();

  router.add('GET', '/health', (_req, res) => {
    sendJson(res, 200, { status: 'ok' });
  });

  return createServer(router.handle);
}
