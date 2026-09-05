import * as SecureStore from 'expo-secure-store';

/**
 * `expo-secure-store` only — never `AsyncStorage`, which is plaintext on disk
 * (ai/ARCHITECTURE.md "Token storage", NFR-8). The refresh token is the one credential
 * that must survive an app restart, so it's the only thing persisted here.
 */
const REFRESH_TOKEN_KEY = 'refreshToken';

export const secureStorage = {
  getRefreshToken: (): Promise<string | null> => SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string): Promise<void> => SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token),
  clearRefreshToken: (): Promise<void> => SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
};
