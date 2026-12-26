import {createAppError} from '@core/errors/appError';
import type {KeyValueStorage, SecureStorage, StorageResult} from './types';

export function createMemoryKeyValueStorage(): KeyValueStorage {
  const map = new Map<string, string | boolean>();

  return {
    getString(key) {
      const val = map.get(key);
      return typeof val === 'string' ? val : undefined;
    },
    setString(key, value) {
      map.set(key, value);
    },
    getBoolean(key) {
      const val = map.get(key);
      return typeof val === 'boolean' ? val : undefined;
    },
    setBoolean(key, value) {
      map.set(key, value);
    },
    delete(key) {
      map.delete(key);
    },
    clearAll() {
      map.clear();
    },
    getAllKeys() {
      return Array.from(map.keys());
    },
  };
}

export type MemorySecureStorageOptions = {
  failWrites?: boolean;
  failReads?: boolean;
};

export function createMemorySecureStorage(
  options: MemorySecureStorageOptions = {},
): SecureStorage {
  const map = new Map<string, string>();

  return {
    async getItem(key): Promise<StorageResult<string | null>> {
      if (options.failReads) {
        return {
          ok: false,
          error: createAppError({
            kind: 'storage',
            code: 'MEMORY_READ_FAILED',
            message: 'Simulated secure storage read failure.',
          }),
        };
      }
      return {ok: true, value: map.get(key) ?? null};
    },

    async setItem(key, value): Promise<StorageResult<void>> {
      if (options.failWrites) {
        return {
          ok: false,
          error: createAppError({
            kind: 'storage',
            code: 'MEMORY_WRITE_FAILED',
            message: 'Simulated secure storage write failure.',
          }),
        };
      }
      map.set(key, value);
      return {ok: true, value: undefined};
    },

    async removeItem(key): Promise<StorageResult<void>> {
      map.delete(key);
      return {ok: true, value: undefined};
    },
  };
}
