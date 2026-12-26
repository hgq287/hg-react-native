export type PushPermissionStatus = 'granted' | 'denied' | 'undetermined';

export type PushNotificationPayload = {
  id: string;
  title: string;
  body: string;
  deepLink?: string;
  data?: Record<string, unknown>;
};

export interface PushNotificationAdapter {
  getPermissionStatus(): Promise<PushPermissionStatus>;
  requestPermission(): Promise<PushPermissionStatus>;
  getToken(): Promise<string | null>;
  onNotificationOpen(
    listener: (payload: PushNotificationPayload) => void,
  ): () => void;
  simulateNotificationOpen?(payload: PushNotificationPayload): void;
}
