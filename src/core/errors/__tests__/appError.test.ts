import {createAppError, isAppError, toAppError} from '../appError';

describe('appError', () => {
  it('creates and identifies an AppError', () => {
    const err = createAppError({
      kind: 'validation',
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please check your input.',
      fieldErrors: {email: 'Invalid email'},
    });

    expect(isAppError(err)).toBe(true);
    expect(isAppError(new Error('nope'))).toBe(false);
    expect(isAppError(null)).toBe(false);
    expect(err.fieldErrors?.email).toBe('Invalid email');
  });

  it('converts unknown errors cleanly via toAppError', () => {
    const existing = createAppError({kind: 'network', message: 'Offline'});
    expect(toAppError(existing)).toBe(existing);

    const fromError = toAppError(new Error('Boom'));
    expect(fromError.kind).toBe('unknown');
    expect(fromError.message).toBe('Boom');

    const fromString = toAppError('Plain failure');
    expect(fromString.message).toBe('Plain failure');

    const fromNull = toAppError(null, 'Fallback');
    expect(fromNull.message).toBe('Fallback');
  });
});
