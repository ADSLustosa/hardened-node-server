import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJson } from './http.ts';

export type Handler = (req: IncomingMessage, res: ServerResponse) => void;

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface Router {
  add(method: Method, path: string, handler: Handler): void;
  handle(req: IncomingMessage, res: ServerResponse): void;
}

export function createRouter(): Router {
  const routes = new Map<string, Map<string, Handler>>();

  function add(method: Method, path: string, handler: Handler): void {
    let methods = routes.get(path);
    if (methods === undefined) {
      methods = new Map<string, Handler>();
      routes.set(path, methods);
    }
    methods.set(method, handler);
  }

  function handle(req: IncomingMessage, res: ServerResponse): void {
    const methods = routes.get(pathOf(req.url));

    if (methods === undefined) {
      sendJson(res, 404, { error: 'Not Found' });
      return;
    }

    const method = req.method === 'HEAD' ? 'GET' : req.method;
    const handler = method === undefined ? undefined : methods.get(method);

    if (handler === undefined) {
      res.setHeader('Allow', allowedMethods(methods));
      sendJson(res, 405, { error: 'Method Not Allowed' });
      return;
    }

    handler(req, res);
  }

  return { add, handle };
}

function pathOf(url: string | undefined): string {
  const raw = url ?? '/';
  const queryStart = raw.indexOf('?');
  return queryStart === -1 ? raw : raw.slice(0, queryStart);
}

function allowedMethods(methods: Map<string, Handler>): string {
  const allowed = [...methods.keys()];
  if (methods.has('GET')) {
    allowed.push('HEAD');
  }
  return allowed.join(', ');
}
