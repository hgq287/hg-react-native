export type OfflineMutationKind =
  'createItem' | 'updateItem' | 'toggleItem' | 'deleteItem';

export type CreateItemMutationPayload = {
  title: string;
  category?: string;
};

export type UpdateItemMutationPayload = {
  id: string;
  title?: string;
  category?: string;
  status?: 'open' | 'done';
};

export type ToggleItemMutationPayload = {
  id: string;
  status: 'open' | 'done';
};

export type DeleteItemMutationPayload = {
  id: string;
};

export type OfflineMutationPayloadMap = {
  createItem: CreateItemMutationPayload;
  updateItem: UpdateItemMutationPayload;
  toggleItem: ToggleItemMutationPayload;
  deleteItem: DeleteItemMutationPayload;
};

export type OfflineMutation<
  K extends OfflineMutationKind = OfflineMutationKind,
> = {
  id: string;
  kind: K;
  payload: OfflineMutationPayloadMap[K];
  idempotencyKey: string;
  tempId?: string;
  createdAt: string;
  attempts: number;
  nextAttemptAt: number;
  lastError?: string;
};

export type OfflineDeadLetter = {
  mutation: OfflineMutation;
  reason: string;
  failedAt: string;
};

export type OfflineQueueSnapshot = {
  pending: OfflineMutation[];
  deadLetters: OfflineDeadLetter[];
  isFlushing: boolean;
};

export type EnqueueMutationInput<K extends OfflineMutationKind> = {
  kind: K;
  payload: OfflineMutationPayloadMap[K];
  idempotencyKey?: string;
  tempId?: string;
};

export interface OfflineMutationQueue {
  getSnapshot(): OfflineQueueSnapshot;
  enqueue<K extends OfflineMutationKind>(
    input: EnqueueMutationInput<K>,
  ): OfflineMutation<K>;
  flush(): Promise<void>;
  clear(): void;
  clearDeadLetters(): void;
  subscribe(listener: () => void): () => void;
  start(): () => void;
}
