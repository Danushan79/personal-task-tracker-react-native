import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useAuth } from '@/hooks/use-auth';
import { useTaskNotificationRouter } from '@/hooks/use-task-notification-router';
import { useThemePreference } from '@/hooks/use-theme-preference';
import { AuthProvider, type AuthStatus } from '@/providers/auth-provider';
import { QueryProvider } from '@/providers/query-provider';
import { ThemePreferenceProvider } from '@/providers/theme-preference-provider';
import { configureNotifications } from '@/services/task-notifications';

SplashScreen.preventAutoHideAsync();
configureNotifications();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemePreferenceProvider>
        <QueryProvider>
          <AuthProvider>
            <AppShell fontsLoaded={fontsLoaded} />
          </AuthProvider>
        </QueryProvider>
      </ThemePreferenceProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Keeps the splash screen up until BOTH the fonts and the auth-restore are done — hiding
 * it after fonts alone would show a blank frame while the session is still resolving,
 * and rendering a loading screen first would make Sign In flash for a returning user
 * (FR-1.6, ai/ARCHITECTURE.md "The auth gate").
 */
function AppShell({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { resolvedScheme } = useThemePreference();
  const isDark = resolvedScheme === 'dark';
  const { status } = useAuth();
  const ready = fontsLoaded && status !== 'loading';

  useTaskNotificationRouter();

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <RootNavigator status={status} />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

function RootNavigator({ status }: { status: AuthStatus }) {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={status === 'authed'}>
        <Stack.Screen name="(app)" />
        <Stack.Screen name="task/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="task/[id]" />
        <Stack.Screen name="task/[id]/edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="category/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="category/[id]/edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="profile" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'anon'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Screen name="terms" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
