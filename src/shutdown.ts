import type { Server } from 'node:http';

export interface ShutdownResult {
  forced: boolean;
}

const IDLE_SWEEP_MS = 50;

export function closeGracefully(server: Server, timeoutMs: number): Promise<ShutdownResult> {
  return new Promise((resolve, reject) => {
    let forced = false;

    const sweep = setInterval(() => server.closeIdleConnections(), IDLE_SWEEP_MS);
    sweep.unref();

    const deadline = setTimeout(() => {
      forced = true;
      server.closeAllConnections();
    }, timeoutMs);
    deadline.unref();

    server.close((error) => {
      clearInterval(sweep);
      clearTimeout(deadline);
      if (error) {
        reject(error);
        return;
      }
      resolve({ forced });
    });

    server.closeIdleConnections();
  });
}
