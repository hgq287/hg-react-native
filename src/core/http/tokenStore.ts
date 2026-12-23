import type {SecureStorage, StorageResult} from '@core/storage/types';
import type {AuthUser} from '@src/types/types';

export type TokenPair = {
  accessToken: string;
  refreshToken?: string;
};

export interface TokenStore {
  getAccessToken(): Promise<string | null>;
  getRefreshToken(): Promise<string | null>;
  getSessionUser(): Promise<AuthUser | null>;
  saveSession(tokens: TokenPair, user: AuthUser): Promise<StorageResult<void>>;
  saveTokens(tokens: TokenPair): Promise<StorageResult<void>>;
  clear(): Promise<void>;
}

const KEYS = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  sessionUser: 'sessionUser',
} as const;

export function createTokenStore(secureStorage: SecureStorage): TokenStore {
  let cachedAccessToken: string | null | undefined;
  let cachedRefreshToken: string | null | undefined;
  let cachedUser: AuthUser | null | undefined;

  return {
    async getAccessToken(): Promise<string | null> {
      if (cachedAccessToken !== undefined) {
        return cachedAccessToken;
      }
      const res = await secureStorage.getItem(KEYS.accessToken);
      cachedAccessToken = res.ok ? res.value : null;
      return cachedAccessToken;
    },

    async getRefreshToken(): Promise<string | null> {
      if (cachedRefreshToken !== undefined) {
        return cachedRefreshToken;
      }
      const res = await secureStorage.getItem(KEYS.refreshToken);
      cachedRefreshToken = res.ok ? res.value : null;
      return cachedRefreshToken;
    },

    async getSessionUser(): Promise<AuthUser | null> {
      if (cachedUser !== undefined) {
        return cachedUser;
      }
      const res = await secureStorage.getItem(KEYS.sessionUser);
      if (!res.ok || !res.value) {
        cachedUser = null;
        return null;
      }
      try {
        cachedUser = JSON.parse(res.value) as AuthUser;
        return cachedUser;
      } catch {
        cachedUser = null;
        return null;
      }
    },

    async saveTokens(tokens: TokenPair): Promise<StorageResult<void>> {
      const accessRes = await secureStorage.setItem(
        KEYS.accessToken,
        tokens.accessToken,
      );
      if (!accessRes.ok) {
        return accessRes;
      }
      cachedAccessToken = tokens.accessToken;

      if (tokens.refreshToken) {
        const refreshRes = await secureStorage.setItem(
          KEYS.refreshToken,
          tokens.refreshToken,
        );
        if (!refreshRes.ok) {
          return refreshRes;
        }
        cachedRefreshToken = tokens.refreshToken;
      }

      return {ok: true, value: undefined};
    },

    async saveSession(
      tokens: TokenPair,
      user: AuthUser,
    ): Promise<StorageResult<void>> {
      const tokenRes = await this.saveTokens(tokens);
      if (!tokenRes.ok) {
        return tokenRes;
      }

      const userRes = await secureStorage.setItem(
        KEYS.sessionUser,
        JSON.stringify(user),
      );
      if (!userRes.ok) {
        return userRes;
      }
      cachedUser = user;
      return {ok: true, value: undefined};
    },

    async clear(): Promise<void> {
      cachedAccessToken = null;
      cachedRefreshToken = null;
      cachedUser = null;
      await secureStorage.removeItem(KEYS.accessToken);
      await secureStorage.removeItem(KEYS.refreshToken);
      await secureStorage.removeItem(KEYS.sessionUser);
    },
  };
}
