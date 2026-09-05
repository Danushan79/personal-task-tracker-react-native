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

/**
 * Non-credential app settings (currently just the theme preference). Not sensitive, but
 * reusing SecureStore avoids adding AsyncStorage as a second storage dependency for one
 * small string.
 */
const THEME_PREFERENCE_KEY = 'themePreference';

export const preferencesStorage = {
  getThemePreference: (): Promise<string | null> => SecureStore.getItemAsync(THEME_PREFERENCE_KEY),
  setThemePreference: (value: string): Promise<void> => SecureStore.setItemAsync(THEME_PREFERENCE_KEY, value),
};
