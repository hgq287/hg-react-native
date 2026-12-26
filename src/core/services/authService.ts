import type {HttpClient} from '@core/http/types';
import type {TokenStore} from '@core/http/tokenStore';
import type {Logger} from '@core/logger/logger';
import type {SessionEvents} from '@core/session/sessionEvents';
import type {AuthUser} from '@src/types/types';

export type SignInPayload = {
  email: string;
  password: string;
};

export type SignUpPayload = {
  email: string;
  password: string;
  displayName?: string;
};

export type AuthTokenResponse = {
  uid: string;
  idToken: string;
  refreshToken?: string;
  email?: string;
  displayName?: string;
};

export type ForgotPasswordResponse = {
  sent: boolean;
  message?: string;
};

export interface AuthService {
  hydrate(): Promise<AuthUser | null>;
  signIn(payload: SignInPayload): Promise<AuthUser>;
  signUp(payload: SignUpPayload): Promise<AuthUser>;
  forgotPassword(email: string): Promise<ForgotPasswordResponse>;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
}

export type AuthServiceDeps = {
  httpClient: HttpClient;
  tokenStore: TokenStore;
  sessionEvents: SessionEvents;
  logger: Logger;
};

export function createAuthService(deps: AuthServiceDeps): AuthService {
  const {httpClient, tokenStore, sessionEvents, logger} = deps;

  async function persistAuthResponse(
    data: AuthTokenResponse,
    fallbackEmail: string,
  ): Promise<AuthUser> {
    const user: AuthUser = {
      uid: data.uid,
      email: data.email ?? fallbackEmail,
      displayName: data.displayName,
    };

    const saveResult = await tokenStore.saveSession(
      {
        accessToken: data.idToken,
        refreshToken: data.refreshToken,
      },
      user,
    );

    if (!saveResult.ok) {
      throw saveResult.error;
    }

    return user;
  }

  return {
    async hydrate(): Promise<AuthUser | null> {
      const accessToken = await tokenStore.getAccessToken();
      const user = await tokenStore.getSessionUser();
      if (!accessToken || !user) {
        return null;
      }
      return user;
    },

    async signIn(payload: SignInPayload): Promise<AuthUser> {
      const data = await httpClient.post<AuthTokenResponse>(
        'accounts/signin',
        payload,
        {skipAuth: true},
      );
      return persistAuthResponse(data, payload.email);
    },

    async signUp(payload: SignUpPayload): Promise<AuthUser> {
      const data = await httpClient.post<AuthTokenResponse>(
        'accounts/signup',
        payload,
        {skipAuth: true},
      );
      return persistAuthResponse(data, payload.email);
    },

    async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
      return httpClient.post<ForgotPasswordResponse>(
        'accounts/password/forgot',
        {email},
        {skipAuth: true},
      );
    },

    async signOut(): Promise<void> {
      const refreshToken = await tokenStore.getRefreshToken();
      if (refreshToken) {
        try {
          await httpClient.post('accounts/signout', {refreshToken});
        } catch (err) {
          // Best-effort server revoke: always clear local session even if offline.
          logger.warn('Server sign-out failed; clearing local session anyway', {
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
      await tokenStore.clear();
      sessionEvents.notifyUnauthorized();
    },

    async deleteAccount(): Promise<void> {
      await httpClient.delete('me');
      await tokenStore.clear();
      sessionEvents.notifyUnauthorized();
    },
  };
}
