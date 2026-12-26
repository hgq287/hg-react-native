export type CrashMessageLevel = 'info' | 'warning' | 'error';

export type TelemetryEventKind = 'crash' | 'analytics' | 'breadcrumb';

export type TelemetryEvent = {
  id: string;
  kind: TelemetryEventKind;
  name: string;
  timestamp: string;
  data?: Record<string, unknown>;
};

export interface CrashReporter {
  captureException(error: unknown, context?: Record<string, unknown>): void;
  captureMessage?(message: string, level?: CrashMessageLevel): void;
  setUser(user: {id: string; email?: string} | null): void;
  addBreadcrumb?(
    category: string,
    message: string,
    data?: Record<string, unknown>,
  ): void;
}

export interface AnalyticsTracker {
  track(event: string, properties?: Record<string, unknown>): void;
  screen(name: string, properties?: Record<string, unknown>): void;
  identify(userId: string | null, traits?: Record<string, unknown>): void;
  reset(): void;
}

export interface TelemetryBuffer {
  getRecentEvents(): TelemetryEvent[];
  clearEvents(): void;
}

export interface TelemetryClient {
  crashReporter: CrashReporter;
  analytics: AnalyticsTracker;
  buffer: TelemetryBuffer;
}
