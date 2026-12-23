export type WorkspaceItem = {
  id: string;
  title: string;
  category: string;
  status: 'open' | 'done';
  createdAt: string;
};

export type ItemsListResponse = {
  items: WorkspaceItem[];
  total: number;
};

export type CreateItemRequest = {
  title: string;
  category?: string;
};

export type UpdateItemRequest = {
  id: string;
  title?: string;
  category?: string;
  status?: 'open' | 'done';
};
