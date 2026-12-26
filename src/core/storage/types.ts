import type {AppError} from '@core/errors/appError';

export type StorageResult<T = void> =
  {ok: true; value: T} | {ok: false; error: AppError};

export interface SecureStorage {
  getItem(key: string): Promise<StorageResult<string | null>>;
  setItem(key: string, value: string): Promise<StorageResult<void>>;
  removeItem(key: string): Promise<StorageResult<void>>;
}

export interface KeyValueStorage {
  getString(key: string): string | undefined;
  setString(key: string, value: string): void;
  getBoolean(key: string): boolean | undefined;
  setBoolean(key: string, value: boolean): void;
  delete(key: string): void;
  clearAll(): void;
  getAllKeys(): string[];
}
