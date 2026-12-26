import type {Logger} from '@core/logger/logger';
import type {
  AnalyticsTracker,
  CrashReporter,
  TelemetryBuffer,
  TelemetryClient,
  TelemetryEvent,
  TelemetryEventKind,
} from './types';

export type ConsoleTelemetryOptions = {
  enabled?: boolean;
  maxBufferSize?: number;
};

let seq = 0;
function nextEventId(): string {
  seq += 1;
  return `tel-${Date.now()}-${seq}`;
}

export function createNoopTelemetry(): TelemetryClient {
  const crashReporter: CrashReporter = {
    captureException: () => {},
    captureMessage: () => {},
    setUser: () => {},
    addBreadcrumb: () => {},
  };

  const analytics: AnalyticsTracker = {
    track: () => {},
    screen: () => {},
    identify: () => {},
    reset: () => {},
  };

  const buffer: TelemetryBuffer = {
    getRecentEvents: () => [],
    clearEvents: () => {},
  };

  return {crashReporter, analytics, buffer};
}

export function createConsoleTelemetry(
  logger: Logger,
  options: ConsoleTelemetryOptions = {},
): TelemetryClient {
  const enabled = options.enabled ?? true;
  const maxBufferSize = Math.max(1, options.maxBufferSize ?? 50);
  const events: TelemetryEvent[] = [];

  const record = (
    kind: TelemetryEventKind,
    name: string,
    data?: Record<string, unknown>,
  ) => {
    events.push({
      id: nextEventId(),
      kind,
      name,
      timestamp: new Date().toISOString(),
      data,
    });
    if (events.length > maxBufferSize) {
      events.splice(0, events.length - maxBufferSize);
    }
  };

  const crashReporter: CrashReporter = {
    captureException(error, context) {
      const message = error instanceof Error ? error.message : String(error);
      record('crash', message, context);
      if (enabled) {
        logger.error('CrashReporter captured exception', {
          error: message,
          context,
        });
      }
    },
    captureMessage(message, level = 'info') {
      record('crash', message, {level});
      if (enabled) {
        const logFn =
          level === 'error'
            ? logger.error
            : level === 'warning'
              ? logger.warn
              : logger.info;
        logFn(`CrashReporter message: ${message}`);
      }
    },
    setUser(user) {
      record('breadcrumb', 'crash.set_user', {userId: user?.id ?? null});
      if (enabled) {
        logger.info('CrashReporter user updated', {
          userId: user?.id ?? null,
        });
      }
    },
    addBreadcrumb(category, message, data) {
      record('breadcrumb', `${category}: ${message}`, data);
      if (enabled) {
        logger.debug(`Breadcrumb [${category}] ${message}`, data);
      }
    },
  };

  const analytics: AnalyticsTracker = {
    track(event, properties) {
      record('analytics', event, properties);
      if (enabled) {
        logger.info(`Analytics event: ${event}`, properties);
      }
    },
    screen(name, properties) {
      record('analytics', `screen:${name}`, properties);
      if (enabled) {
        logger.info(`Analytics screen: ${name}`, properties);
      }
    },
    identify(userId, traits) {
      record('analytics', 'identify', {userId, ...traits});
      if (enabled) {
        logger.info('Analytics identify', {userId});
      }
    },
    reset() {
      record('analytics', 'reset');
      if (enabled) {
        logger.info('Analytics reset');
      }
    },
  };

  const buffer: TelemetryBuffer = {
    getRecentEvents: () => [...events].reverse(),
    clearEvents: () => {
      events.length = 0;
    },
  };

  return {crashReporter, analytics, buffer};
}
