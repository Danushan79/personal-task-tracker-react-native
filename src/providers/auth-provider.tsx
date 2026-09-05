import { createContext, useEffect, useState, type ReactNode } from 'react';

import { authApi } from '@/api/auth.api';
import { setAuthHandlers, setAuthTokens } from '@/api/client';
import { cancelAllTaskNotifications } from '@/services/task-notifications';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/types/api';
import { secureStorage } from '@/utils/storage';

export type AuthStatus = 'loading' | 'authed' | 'anon';

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  signIn: (body: LoginRequest) => Promise<void>;
  signUp: (body: RegisterRequest) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

async function applySession(auth: AuthResponse): Promise<void> {
  setAuthTokens(auth);
  await secureStorage.setRefreshToken(auth.refreshToken);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);

  // Wires the client's 401 -> refresh flow back into the session: a token rotated
  // mid-request must be persisted, and a refresh that fails must sign the user out.
  useEffect(() => {
    setAuthHandlers({
      onTokensRefreshed: (tokens) => {
        secureStorage.setRefreshToken(tokens.refreshToken).catch(() => {});
      },
      onRefreshFailed: () => {
        secureStorage.clearRefreshToken().catch(() => {});
        setUser(null);
        setStatus('anon');
        void cancelAllTaskNotifications();
      },
    });
  }, []);

  useEffect(() => {
    async function restoreSession() {
      const refreshToken = await secureStorage.getRefreshToken();

      if (!refreshToken) {
        setStatus('anon');
        return;
      }

      try {
        const tokens = await authApi.refresh({ refreshToken });
        setAuthTokens(tokens);
        await secureStorage.setRefreshToken(tokens.refreshToken);
        setUser(await authApi.me());
        setStatus('authed');
      } catch {
        setAuthTokens(null);
        await secureStorage.clearRefreshToken();
        setStatus('anon');
      }
    }

    restoreSession();
  }, []);

  async function signIn(body: LoginRequest) {
    const auth = await authApi.login(body);
    await applySession(auth);
    setUser(auth.user);
    setStatus('authed');
  }

  async function signUp(body: RegisterRequest) {
    const auth = await authApi.register(body);
    await applySession(auth);
    setUser(auth.user);
    setStatus('authed');
  }

  async function signOut() {
    const refreshToken = await secureStorage.getRefreshToken();
    setAuthTokens(null);
    await secureStorage.clearRefreshToken();
    setUser(null);
    setStatus('anon');
    void cancelAllTaskNotifications();

    if (refreshToken) {
      authApi.logout({ refreshToken }).catch(() => {});
    }
  }

  return <AuthContext value={{ status, user, signIn, signUp, signOut }}>{children}</AuthContext>;
}
