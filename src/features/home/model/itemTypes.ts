export type WorkspaceItem = {
  id: string;
  title: string;
  category: string;
  status: 'open' | 'done';
  createdAt: string;
  pendingSync?: boolean;
};

export type ItemsQueryParams = {
  cursor?: string;
  limit?: number;
  q?: string;
  status?: 'all' | 'open' | 'done';
};

export type ItemsListResponse = {
  items: WorkspaceItem[];
  total: number;
  nextCursor?: string | null;
  hasMore?: boolean;
};

export type CreateItemRequest = {
  title: string;
  category?: string;
  idempotencyKey?: string;
};

export type UpdateItemRequest = {
  id: string;
  title?: string;
  category?: string;
  status?: 'open' | 'done';
};
