import {
  createConsoleLogger,
  createCrashReporter,
  REDACTED,
  redactSensitive,
} from '../logger';

describe('logger and redaction', () => {
  it('redacts sensitive keys and Bearer tokens recursively', () => {
    const input = {
      email: 'demo@example.com',
      password: 'Password123!',
      idToken: 'secret-id-token',
      refreshToken: 'secret-refresh',
      headers: {
        Authorization: 'Bearer abc.def.ghi',
        'X-Request-Id': 'req-1',
      },
      nested: [{apiKey: '123', label: 'ok'}],
    };

    const out = redactSensitive(input) as Record<string, unknown>;
    expect(out.email).toBe('demo@example.com');
    expect(out.password).toBe(REDACTED);
    expect(out.idToken).toBe(REDACTED);
    expect(out.refreshToken).toBe(REDACTED);
    expect((out.headers as Record<string, unknown>).Authorization).toBe(
      REDACTED,
    );
    expect((out.headers as Record<string, unknown>)['X-Request-Id']).toBe(
      'req-1',
    );
    expect(
      (
        (out.nested as Array<Record<string, unknown>>)[0] as Record<
          string,
          unknown
        >
      ).apiKey,
    ).toBe(REDACTED);
  });

  it('redacts raw Bearer strings', () => {
    expect(redactSensitive('Bearer tok_123')).toBe(`Bearer ${REDACTED}`);
  });

  it('logs with redacted metadata when enabled and stays quiet when disabled', () => {
    const infoSpy = jest.spyOn(console, 'info').mockImplementation(() => {});
    const logger = createConsoleLogger(true);
    logger.info('Sign in', {password: 'secret'});
    expect(infoSpy).toHaveBeenCalledWith('[INFO] Sign in', {
      password: REDACTED,
    });

    infoSpy.mockClear();
    const quiet = createConsoleLogger(false);
    quiet.info('Should not log');
    expect(infoSpy).not.toHaveBeenCalled();
    infoSpy.mockRestore();
  });

  it('wires CrashReporter to logger only when enabled', () => {
    const error = jest.fn();
    const info = jest.fn();
    const stubLogger = {debug: jest.fn(), info, warn: jest.fn(), error};

    const disabled = createCrashReporter(false, stubLogger);
    disabled.captureException(new Error('ignored'));
    expect(error).not.toHaveBeenCalled();

    const enabled = createCrashReporter(true, stubLogger);
    enabled.captureException(new Error('boom'));
    enabled.setUser({id: 'u1'});
    expect(error).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledTimes(1);
  });
});
