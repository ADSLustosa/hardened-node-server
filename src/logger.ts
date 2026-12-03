export type LogValue = string | number | boolean;
export type LogFields = Readonly<Record<string, LogValue>>;

export interface Logger {
  info(msg: string, fields?: LogFields): void;
  error(msg: string, fields?: LogFields): void;
}

export type LogSink = (line: string) => void;

const stdoutSink: LogSink = (line) => {
  process.stdout.write(`${line}\n`);
};

export function createLogger(sink: LogSink = stdoutSink, now: () => number = Date.now): Logger {
  function write(level: 'info' | 'error', msg: string, fields: LogFields = {}): void {
    sink(JSON.stringify({ ...fields, time: new Date(now()).toISOString(), level, msg }));
  }

  return {
    info: (msg, fields) => write('info', msg, fields),
    error: (msg, fields) => write('error', msg, fields),
  };
}
