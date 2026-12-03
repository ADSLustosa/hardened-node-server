export interface Config {
  host: string;
  port: number;
}

export type Env = Readonly<Record<string, string | undefined>>;

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 3000;
const MAX_PORT = 65_535;

export function loadConfig(env: Env): Config {
  return { host: parseHost(env.HOST), port: parsePort(env.PORT) };
}

function parseHost(raw: string | undefined): string {
  if (raw === undefined) {
    return DEFAULT_HOST;
  }
  if (!/^[A-Za-z0-9.:-]+$/.test(raw)) {
    throw new Error('Invalid HOST: expected a hostname or IP address');
  }
  return raw;
}

function parsePort(raw: string | undefined): number {
  if (raw === undefined) {
    return DEFAULT_PORT;
  }
  if (!/^\d{1,5}$/.test(raw)) {
    throw new Error('Invalid PORT: expected an integer from 0 to 65535');
  }
  const port = Number(raw);
  if (port > MAX_PORT) {
    throw new Error('Invalid PORT: expected an integer from 0 to 65535');
  }
  return port;
}
