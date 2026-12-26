import {Platform} from 'react-native';

import type {
  PushNotificationAdapter,
  PushNotificationPayload,
  PushPermissionStatus,
} from './types';

export type MockPushAdapterOptions = {
  initialStatus?: PushPermissionStatus;
  platform?: string;
};

export function createMockPushAdapter(
  options: MockPushAdapterOptions = {},
): PushNotificationAdapter {
  let status: PushPermissionStatus = options.initialStatus ?? 'undetermined';
  const platform = options.platform ?? Platform.OS;
  const token = `mock-push-token-${platform}`;
  const listeners = new Set<(payload: PushNotificationPayload) => void>();

  return {
    async getPermissionStatus(): Promise<PushPermissionStatus> {
      return status;
    },

    async requestPermission(): Promise<PushPermissionStatus> {
      status = 'granted';
      return status;
    },

    async getToken(): Promise<string | null> {
      if (status !== 'granted') {
        return null;
      }
      return token;
    },

    onNotificationOpen(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    simulateNotificationOpen(payload) {
      listeners.forEach(listener => listener(payload));
    },
  };
}
