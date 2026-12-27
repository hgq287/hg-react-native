import {isAppError} from '@core/errors/appError';
import type {HttpClient} from '@core/http/types';
import type {Logger} from '@core/logger/logger';
import type {NetworkMonitor} from '@core/network/networkMonitor';
import type {KeyValueStorage} from '@core/storage/types';
import type {
  EnqueueMutationInput,
  OfflineDeadLetter,
  OfflineMutation,
  OfflineMutationKind,
  OfflineMutationQueue,
  OfflineQueueSnapshot,
} from './types';

export const OFFLINE_QUEUE_STORAGE_KEY = 'offline.mutationQueue.v1';

export type OfflineQueueDeps = {
  kvStorage: KeyValueStorage;
  httpClient: HttpClient;
  networkMonitor: NetworkMonitor;
  logger: Logger;
  maxRetries?: number;
  baseBackoffMs?: number;
  maxBackoffMs?: number;
  now?: () => number;
  onSyncComplete?: () => void;
  onDeadLetter?: (entry: OfflineDeadLetter) => void;
};

let seq = 0;
function createId(prefix: string): string {
  seq += 1;
  return `${prefix}_${Date.now()}_${seq}`;
}

function isPermanentClientError(error: unknown): boolean {
  if (isAppError(error)) {
    const status = error.status ?? 0;
    return status >= 400 && status < 500 && status !== 408 && status !== 429;
  }
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = Number((error as {status?: number}).status);
    return status >= 400 && status < 500 && status !== 408 && status !== 429;
  }
  return false;
}

function errorMessageOf(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (isAppError(error)) {
    return error.message;
  }
  return String(error);
}

function loadPersistedQueue(kvStorage: KeyValueStorage): OfflineMutation[] {
  const raw = kvStorage.getString(OFFLINE_QUEUE_STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflineMutation[]) : [];
  } catch {
    return [];
  }
}

export function createOfflineMutationQueue(
  deps: OfflineQueueDeps,
): OfflineMutationQueue {
  const {
    kvStorage,
    httpClient,
    networkMonitor,
    logger,
    maxRetries = 5,
    baseBackoffMs = 1000,
    maxBackoffMs = 30000,
    now = () => Date.now(),
    onSyncComplete,
    onDeadLetter,
  } = deps;

  let pending: OfflineMutation[] = loadPersistedQueue(kvStorage);
  let deadLetters: OfflineDeadLetter[] = [];
  let isFlushing = false;
  const tempIdMap = new Map<string, string>();
  const listeners = new Set<() => void>();

  const persist = () => {
    if (pending.length === 0) {
      kvStorage.delete(OFFLINE_QUEUE_STORAGE_KEY);
    } else {
      kvStorage.setString(OFFLINE_QUEUE_STORAGE_KEY, JSON.stringify(pending));
    }
  };

  const notify = () => {
    listeners.forEach(listener => listener());
  };

  const resolveId = (id: string): string => tempIdMap.get(id) ?? id;

  async function executeMutation(mutation: OfflineMutation): Promise<void> {
    switch (mutation.kind) {
      case 'createItem': {
        const payload = mutation.payload as {title: string; category?: string};
        const created = await httpClient.post<{id?: string}>('items', payload, {
          headers: {'Idempotency-Key': mutation.idempotencyKey},
        });
        if (mutation.tempId && created?.id) {
          tempIdMap.set(mutation.tempId, created.id);
        }
        return;
      }
      case 'updateItem': {
        const {id, ...rest} = mutation.payload as {
          id: string;
          title?: string;
          category?: string;
          status?: 'open' | 'done';
        };
        await httpClient.patch(`items/${resolveId(id)}`, rest);
        return;
      }
      case 'toggleItem': {
        const {id, status} = mutation.payload as {
          id: string;
          status: 'open' | 'done';
        };
        await httpClient.patch(`items/${resolveId(id)}`, {status});
        return;
      }
      case 'deleteItem': {
        const {id} = mutation.payload as {id: string};
        await httpClient.delete(`items/${resolveId(id)}`);
        return;
      }
    }
  }

  async function flush(): Promise<void> {
    if (isFlushing || pending.length === 0 || !networkMonitor.isOnline()) {
      return;
    }

    isFlushing = true;
    notify();
    let syncedAny = false;

    try {
      while (pending.length > 0 && networkMonitor.isOnline()) {
        const head = pending[0];
        if (head.nextAttemptAt > now()) {
          break;
        }

        try {
          await executeMutation(head);
          pending = pending.slice(1);
          syncedAny = true;
          persist();
          notify();
        } catch (err) {
          const message = errorMessageOf(err);
          const permanent = isPermanentClientError(err);
          const nextAttempts = head.attempts + 1;

          if (permanent || nextAttempts >= maxRetries) {
            const deadLetter: OfflineDeadLetter = {
              mutation: {...head, attempts: nextAttempts, lastError: message},
              reason: permanent
                ? `Permanent error: ${message}`
                : `Max retries reached: ${message}`,
              failedAt: new Date(now()).toISOString(),
            };
            pending = pending.slice(1);
            deadLetters = [deadLetter, ...deadLetters].slice(0, 20);
            persist();
            logger.warn('Offline mutation moved to dead-letter queue', {
              id: head.id,
              kind: head.kind,
              reason: deadLetter.reason,
            });
            onDeadLetter?.(deadLetter);
            notify();
          } else {
            const delay = Math.min(
              maxBackoffMs,
              baseBackoffMs * Math.pow(2, nextAttempts - 1),
            );
            pending = [
              {
                ...head,
                attempts: nextAttempts,
                nextAttemptAt: now() + delay,
                lastError: message,
              },
              ...pending.slice(1),
            ];
            persist();
            notify();
            // Stop FIFO replay until backoff elapses or connectivity recovers.
            break;
          }
        }
      }
    } finally {
      isFlushing = false;
      notify();
      if (syncedAny) {
        onSyncComplete?.();
      }
    }
  }

  return {
    getSnapshot(): OfflineQueueSnapshot {
      return {
        pending: [...pending],
        deadLetters: [...deadLetters],
        isFlushing,
      };
    },

    enqueue<K extends OfflineMutationKind>(
      input: EnqueueMutationInput<K>,
    ): OfflineMutation<K> {
      const mutation: OfflineMutation<K> = {
        id: createId('mut'),
        kind: input.kind,
        payload: input.payload,
        idempotencyKey: input.idempotencyKey ?? createId('idem'),
        tempId: input.tempId,
        createdAt: new Date(now()).toISOString(),
        attempts: 0,
        nextAttemptAt: 0,
      };
      pending = [...pending, mutation];
      persist();
      notify();
      return mutation;
    },

    flush,

    clear() {
      pending = [];
      tempIdMap.clear();
      persist();
      notify();
    },

    clearDeadLetters() {
      deadLetters = [];
      notify();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    start() {
      const unsubscribe = networkMonitor.subscribe(online => {
        if (online) {
          flush();
        }
      });
      if (networkMonitor.isOnline() && pending.length > 0) {
        flush();
      }
      return unsubscribe;
    },
  };
}
