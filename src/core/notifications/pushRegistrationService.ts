import {Platform} from 'react-native';

import type {HttpClient} from '@core/http/types';
import type {Logger} from '@core/logger/logger';
import type {PushNotificationAdapter} from './types';

export interface PushRegistrationService {
  registerDevice(): Promise<string | null>;
  unregisterDevice(): Promise<void>;
}

export type PushRegistrationDeps = {
  httpClient: HttpClient;
  pushAdapter: PushNotificationAdapter;
  logger: Logger;
};

export function createPushRegistrationService(
  deps: PushRegistrationDeps,
): PushRegistrationService {
  const {httpClient, pushAdapter, logger} = deps;
  let lastRegisteredToken: string | null = null;

  return {
    async registerDevice(): Promise<string | null> {
      const token = await pushAdapter.getToken();
      if (!token) {
        return null;
      }
      try {
        await httpClient.post('devices', {
          token,
          platform: Platform.OS,
        });
        lastRegisteredToken = token;
        return token;
      } catch (err) {
        logger.warn('Push device registration failed', {
          error: err instanceof Error ? err.message : String(err),
        });
        return null;
      }
    },

    async unregisterDevice(): Promise<void> {
      const token = lastRegisteredToken ?? (await pushAdapter.getToken());
      if (!token) {
        return;
      }
      try {
        await httpClient.delete(`devices/${encodeURIComponent(token)}`);
      } catch (err) {
        logger.warn('Push device unregister failed', {
          error: err instanceof Error ? err.message : String(err),
        });
      } finally {
        lastRegisteredToken = null;
      }
    },
  };
}
