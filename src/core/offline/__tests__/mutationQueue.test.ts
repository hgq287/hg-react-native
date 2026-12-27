import {createAppError} from '@core/errors/appError';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {createDefaultNetworkMonitor} from '@core/network/networkMonitor';
import {createMemoryKeyValueStorage} from '@core/storage';
import {
  createOfflineMutationQueue,
  OFFLINE_QUEUE_STORAGE_KEY,
} from '../mutationQueue';

describe('createOfflineMutationQueue', () => {
  it('persists mutations, replays FIFO with Idempotency-Key, and maps tempId to serverId', async () => {
    const kvStorage = createMemoryKeyValueStorage();
    const networkMonitor = createDefaultNetworkMonitor(false);
    const post = jest.fn(async () => ({id: 'srv_42'}));
    const patch = jest.fn(async () => ({id: 'srv_42', status: 'done'}));
    const httpClient = {
      post,
      patch,
      delete: jest.fn(),
    } as unknown as HttpClient;

    const queue = createOfflineMutationQueue({
      kvStorage,
      httpClient,
      networkMonitor,
      logger: createConsoleLogger(false),
    });

    const created = queue.enqueue({
      kind: 'createItem',
      payload: {title: 'Offline task', category: 'Sync'},
      tempId: 'temp_1',
      idempotencyKey: 'idem_fixed_1',
    });
    queue.enqueue({
      kind: 'toggleItem',
      payload: {id: 'temp_1', status: 'done'},
    });

    // Persisted in storage while offline
    expect(kvStorage.getString(OFFLINE_QUEUE_STORAGE_KEY)).toContain(
      created.id,
    );
    expect(queue.getSnapshot().pending).toHaveLength(2);

    // Simulate app restart with a fresh queue reading the same kvStorage
    const restored = createOfflineMutationQueue({
      kvStorage,
      httpClient,
      networkMonitor,
      logger: createConsoleLogger(false),
    });
    expect(restored.getSnapshot().pending).toHaveLength(2);

    const stop = restored.start();
    networkMonitor.setOnline(true);

    // Wait for async flush
    await new Promise<void>(resolve => setTimeout(resolve, 20));
    stop();

    expect(post).toHaveBeenCalledWith(
      'items',
      {title: 'Offline task', category: 'Sync'},
      {headers: {'Idempotency-Key': 'idem_fixed_1'}},
    );
    expect(patch).toHaveBeenCalledWith('items/srv_42', {status: 'done'});
    expect(restored.getSnapshot().pending).toHaveLength(0);
    expect(kvStorage.getString(OFFLINE_QUEUE_STORAGE_KEY)).toBeUndefined();
  });

  it('applies exponential backoff on network errors and retries after delay', async () => {
    let fakeNow = 10000;
    const kvStorage = createMemoryKeyValueStorage();
    const networkMonitor = createDefaultNetworkMonitor(true);
    const del = jest
      .fn()
      .mockRejectedValueOnce(
        createAppError({kind: 'network', message: 'Network lost'}),
      )
      .mockResolvedValueOnce({deleted: true});

    const queue = createOfflineMutationQueue({
      kvStorage,
      httpClient: {delete: del} as unknown as HttpClient,
      networkMonitor,
      logger: createConsoleLogger(false),
      baseBackoffMs: 1000,
      now: () => fakeNow,
    });

    queue.enqueue({kind: 'deleteItem', payload: {id: 'item_9'}});

    await queue.flush();
    expect(del).toHaveBeenCalledTimes(1);
    const afterFirst = queue.getSnapshot().pending[0];
    expect(afterFirst.attempts).toBe(1);
    expect(afterFirst.nextAttemptAt).toBe(11000);

    // Before backoff elapses, flush does not retry yet
    fakeNow = 10500;
    await queue.flush();
    expect(del).toHaveBeenCalledTimes(1);

    // After backoff elapses, retry succeeds
    fakeNow = 11001;
    await queue.flush();
    expect(del).toHaveBeenCalledTimes(2);
    expect(queue.getSnapshot().pending).toHaveLength(0);
  });

  it('drops permanent 4xx errors into dead-letter queue and notifies callback', async () => {
    const kvStorage = createMemoryKeyValueStorage();
    const networkMonitor = createDefaultNetworkMonitor(true);
    const onDeadLetter = jest.fn();
    const post = jest.fn(async () => {
      throw createAppError({
        kind: 'validation',
        status: 422,
        message: 'Title is required',
      });
    });

    const queue = createOfflineMutationQueue({
      kvStorage,
      httpClient: {post} as unknown as HttpClient,
      networkMonitor,
      logger: createConsoleLogger(false),
      onDeadLetter,
    });

    queue.enqueue({kind: 'createItem', payload: {title: ''}});
    await queue.flush();

    expect(queue.getSnapshot().pending).toHaveLength(0);
    expect(queue.getSnapshot().deadLetters).toHaveLength(1);
    expect(onDeadLetter).toHaveBeenCalledTimes(1);
  });
});
