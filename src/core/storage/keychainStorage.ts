import * as Keychain from 'react-native-keychain';

import {createAppError} from '@core/errors/appError';
import type {SecureStorage, StorageResult} from './types';

const DEFAULT_OPTIONS = {
  accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
};

export function createKeychainStorage(namespace = 'hgapp'): SecureStorage {
  const serviceName = (key: string) => `${namespace}.${key}`;

  return {
    async getItem(key: string): Promise<StorageResult<string | null>> {
      try {
        const result = await Keychain.getGenericPassword({
          service: serviceName(key),
          ...DEFAULT_OPTIONS,
        });
        if (!result) {
          return {ok: true, value: null};
        }
        return {ok: true, value: result.password};
      } catch (cause) {
        return {
          ok: false,
          error: createAppError({
            kind: 'storage',
            code: 'KEYCHAIN_READ_FAILED',
            message: `Could not read secure item "${key}".`,
            cause,
          }),
        };
      }
    },

    async setItem(key: string, value: string): Promise<StorageResult<void>> {
      try {
        const result = await Keychain.setGenericPassword(key, value, {
          service: serviceName(key),
          ...DEFAULT_OPTIONS,
        });
        if (!result) {
          return {
            ok: false,
            error: createAppError({
              kind: 'storage',
              code: 'KEYCHAIN_WRITE_REJECTED',
              message: `Keychain rejected saving "${key}".`,
            }),
          };
        }
        return {ok: true, value: undefined};
      } catch (cause) {
        return {
          ok: false,
          error: createAppError({
            kind: 'storage',
            code: 'KEYCHAIN_WRITE_FAILED',
            message: `Could not save secure item "${key}".`,
            cause,
          }),
        };
      }
    },

    async removeItem(key: string): Promise<StorageResult<void>> {
      try {
        const removed = await Keychain.resetGenericPassword({
          service: serviceName(key),
        });
        if (!removed) {
          return {
            ok: false,
            error: createAppError({
              kind: 'storage',
              code: 'KEYCHAIN_DELETE_REJECTED',
              message: `Keychain could not remove "${key}".`,
            }),
          };
        }
        return {ok: true, value: undefined};
      } catch (cause) {
        return {
          ok: false,
          error: createAppError({
            kind: 'storage',
            code: 'KEYCHAIN_DELETE_FAILED',
            message: `Could not remove secure item "${key}".`,
            cause,
          }),
        };
      }
    },
  };
}
