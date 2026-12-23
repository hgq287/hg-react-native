export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type LogMeta = Record<string, unknown>;

export interface Logger {
  debug(message: string, meta?: LogMeta): void;
  info(message: string, meta?: LogMeta): void;
  warn(message: string, meta?: LogMeta): void;
  error(message: string, meta?: LogMeta): void;
}

export interface CrashReporter {
  captureException(error: unknown, context?: LogMeta): void;
  setUser(user: {id: string; email?: string} | null): void;
}

const SENSITIVE_KEY_PATTERN =
  /pass(word)?|token|secret|authorization|cookie|api[-_]?key|credential/i;

export const REDACTED = '[REDACTED]';

export function redactSensitive(value: unknown, depth = 0): unknown {
  if (depth > 6 || value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    if (/^Bearer\s+.+/i.test(value)) {
      return `Bearer ${REDACTED}`;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(item => redactSensitive(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(
      value as Record<string, unknown>,
    )) {
      out[key] = SENSITIVE_KEY_PATTERN.test(key)
        ? REDACTED
        : redactSensitive(entry, depth + 1);
    }
    return out;
  }
  return value;
}

export function createConsoleLogger(enabled = true): Logger {
  const write = (level: LogLevel, message: string, meta?: LogMeta) => {
    if (!enabled) {
      return;
    }
    const safeMeta = meta ? redactSensitive(meta) : undefined;
    const method = console[level] ?? console.log;
    if (safeMeta) {
      method(`[${level.toUpperCase()}] ${message}`, safeMeta);
    } else {
      method(`[${level.toUpperCase()}] ${message}`);
    }
  };

  return {
    debug: (message, meta) => write('debug', message, meta),
    info: (message, meta) => write('info', message, meta),
    warn: (message, meta) => write('warn', message, meta),
    error: (message, meta) => write('error', message, meta),
  };
}

export function createNoopCrashReporter(): CrashReporter {
  return {
    captureException: () => {},
    setUser: () => {},
  };
}

export function createCrashReporter(
  enabled: boolean,
  logger: Logger,
): CrashReporter {
  if (!enabled) {
    return createNoopCrashReporter();
  }
  // Ready to plug in Sentry or Crashlytics when DSN is configured.
  return {
    captureException: (error, context) => {
      logger.error('CrashReporter captured exception', {
        error: error instanceof Error ? error.message : String(error),
        context,
      });
    },
    setUser: user => {
      logger.info('CrashReporter user updated', {
        userId: user?.id ?? null,
      });
    },
  };
}
