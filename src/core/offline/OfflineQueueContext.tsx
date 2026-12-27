import React, {createContext, useContext, useEffect, useState} from 'react';

import {useContainer} from '@app/ContainerContext';
import {baseApi} from '@core/api/baseApi';
import {useAppDispatch} from '@redux/store';
import type {
  EnqueueMutationInput,
  OfflineMutation,
  OfflineMutationKind,
  OfflineQueueSnapshot,
} from './types';

type OfflineQueueContextValue = OfflineQueueSnapshot & {
  pendingCount: number;
  enqueue: <K extends OfflineMutationKind>(
    input: EnqueueMutationInput<K>,
  ) => OfflineMutation<K>;
  flush: () => Promise<void>;
  clear: () => void;
  clearDeadLetters: () => void;
};

const OfflineQueueContext = createContext<OfflineQueueContextValue | null>(
  null,
);

export function OfflineQueueProvider({children}: {children: React.ReactNode}) {
  const {offlineQueue} = useContainer();
  const dispatch = useAppDispatch();
  const [snapshot, setSnapshot] = useState<OfflineQueueSnapshot>(() =>
    offlineQueue.getSnapshot(),
  );

  useEffect(() => {
    let prevPending = offlineQueue.getSnapshot().pending.length;
    const unsubState = offlineQueue.subscribe(() => {
      const next = offlineQueue.getSnapshot();
      setSnapshot(next);
      if (prevPending > 0 && next.pending.length < prevPending) {
        dispatch(baseApi.util.invalidateTags(['Items']));
      }
      prevPending = next.pending.length;
    });
    const unsubNet = offlineQueue.start();
    return () => {
      unsubState();
      unsubNet();
    };
  }, [offlineQueue, dispatch]);

  const value: OfflineQueueContextValue = {
    ...snapshot,
    pendingCount: snapshot.pending.length,
    enqueue: input => offlineQueue.enqueue(input),
    flush: () => offlineQueue.flush(),
    clear: () => offlineQueue.clear(),
    clearDeadLetters: () => offlineQueue.clearDeadLetters(),
  };

  return (
    <OfflineQueueContext.Provider value={value}>
      {children}
    </OfflineQueueContext.Provider>
  );
}

export function useOfflineQueue(): OfflineQueueContextValue {
  const ctx = useContext(OfflineQueueContext);
  if (!ctx) {
    return {
      pending: [],
      deadLetters: [],
      isFlushing: false,
      pendingCount: 0,
      enqueue: () => {
        throw new Error('OfflineQueueProvider is not mounted.');
      },
      flush: async () => {},
      clear: () => {},
      clearDeadLetters: () => {},
    };
  }
  return ctx;
}
