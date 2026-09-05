import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';

// Placeholder — the real dashboard (summary tiles, sections) is built in M4.
// The Sign Out button here is temporary: the designed Profile screen (M8.4) owns it.
export default function DashboardScreen() {
  const { user, signOut } = useAuth();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="headlineLgMobile">Dashboard</ThemedText>
        <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
          Signed in as {user?.email ?? 'unknown'}. Built out in M4.
        </ThemedText>
        <Pressable onPress={signOut} hitSlop={8}>
          <ThemedText type="bodyLg" themeColor="primary">
            Sign Out
          </ThemedText>
        </Pressable>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, padding: Spacing.marginMobile, gap: Spacing.md },
});
