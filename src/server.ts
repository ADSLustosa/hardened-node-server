import type { Server } from 'node:http';
import { createApp } from './app.ts';
import { loadConfig, type Config } from './config.ts';
import { createLogger, type Logger } from './logger.ts';
import { closeGracefully } from './shutdown.ts';

const SHUTDOWN_TIMEOUT_MS = 10_000;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function listenOnSignals(server: Server, logger: Logger): void {
  let shuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    logger.info('shutdown_started', { signal });

    void closeGracefully(server, SHUTDOWN_TIMEOUT_MS).then(
      ({ forced }) => {
        logger.info('shutdown_complete', { forced });
      },
      (error: unknown) => {
        logger.error('shutdown_failed', { error: messageOf(error) });
        process.exitCode = 1;
      },
    );
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

function readConfig(logger: Logger): Config | undefined {
  try {
    return loadConfig(process.env);
  } catch (error) {
    logger.error('invalid_config', { error: messageOf(error) });
    return undefined;
  }
}

function main(): void {
  const logger = createLogger();

  const config = readConfig(logger);
  if (config === undefined) {
    process.exitCode = 1;
    return;
  }

  const server = createApp({ logger });
  listenOnSignals(server, logger);

  server.listen(config.port, config.host, () => {
    const address = server.address();
    const port = typeof address === 'object' && address !== null ? address.port : config.port;
    logger.info('server_listening', { host: config.host, port });
  });
}

main();
