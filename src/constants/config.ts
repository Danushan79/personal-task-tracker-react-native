import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * The Android emulator reaches the host machine at 10.0.2.2, never localhost.
 * On a physical device, set EXPO_PUBLIC_API_URL to your machine's LAN IP —
 * Expo reports the host it served the bundle from, which is a good hint.
 */
function inferDevHost(): string {
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];

  if (Platform.OS === 'android' && (!host || host === 'localhost' || host === '127.0.0.1')) {
    return '10.0.2.2';
  }

  return host ?? 'localhost';
}

const DEFAULT_PORT = 4000;

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? `http://${inferDevHost()}:${DEFAULT_PORT}/api/v1`;

/** How long a single API request may take before it is aborted. */
export const API_TIMEOUT_MS = 15_000;
