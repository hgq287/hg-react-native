export type AppErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'validation'
  | 'not_found'
  | 'conflict'
  | 'rate_limited'
  | 'server'
  | 'storage'
  | 'unknown';

export type FieldErrors = Record<string, string>;

export interface AppError {
  readonly isAppError: true;
  readonly kind: AppErrorKind;
  readonly message: string;
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors?: FieldErrors;
  readonly requestId?: string;
  readonly retryAfterMs?: number;
  readonly cause?: unknown;
}

export type CreateAppErrorInput = {
  kind: AppErrorKind;
  message: string;
  status?: number;
  code?: string;
  fieldErrors?: FieldErrors;
  requestId?: string;
  retryAfterMs?: number;
  cause?: unknown;
};

export function createAppError(input: CreateAppErrorInput): AppError {
  return {
    isAppError: true,
    kind: input.kind,
    message: input.message,
    status: input.status,
    code: input.code,
    fieldErrors: input.fieldErrors,
    requestId: input.requestId,
    retryAfterMs: input.retryAfterMs,
    cause: input.cause,
  };
}

export function isAppError(value: unknown): value is AppError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'isAppError' in value &&
    (value as {isAppError?: unknown}).isAppError === true
  );
}

export function toAppError(
  error: unknown,
  fallbackMessage = 'Something went wrong. Please try again.',
): AppError {
  if (isAppError(error)) {
    return error;
  }
  if (error instanceof Error) {
    return createAppError({
      kind: 'unknown',
      message: error.message || fallbackMessage,
      cause: error,
    });
  }
  return createAppError({
    kind: 'unknown',
    message: typeof error === 'string' && error ? error : fallbackMessage,
    cause: error,
  });
}
