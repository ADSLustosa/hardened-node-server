import assert from 'node:assert/strict';
import { createApp, type AppOptions } from '../src/app.ts';

export interface TestServer {
  baseUrl: string;
  close(): Promise<void>;
}

export async function startTestServer(options: AppOptions = {}): Promise<TestServer> {
  const server = createApp(options);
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
