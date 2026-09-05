import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { useThemePreference } from '@/hooks/use-theme-preference';

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function ProfileScreen() {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const { preference, setPreference } = useThemePreference();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={[styles.header, { borderBottomColor: theme.outlineVariant }]}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="arrow_back" size={24} color={theme.onSurface} />
          </Pressable>
          <ThemedText type="headlineMd">Profile</ThemedText>
        </View>

        <View style={styles.content}>
          <View style={styles.identity}>
            <View style={[styles.avatar, { backgroundColor: theme.primaryContainer }]}>
              <ThemedText type="headlineMd" style={{ color: theme.onPrimaryContainer }}>
                {user ? initials(user.name) : ''}
              </ThemedText>
            </View>
            <ThemedText type="headlineMd">{user?.name}</ThemedText>
            <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
              {user?.email}
            </ThemedText>
          </View>

          <View style={styles.section}>
            <ThemedText type="labelMd" themeColor="onSurfaceVariant">
              Theme
            </ThemedText>
            <SegmentedControl
              options={[
                { value: 'system', label: 'System' },
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
              value={preference}
              onChange={setPreference}
            />
          </View>

          <Link href="/terms" style={styles.row}>
            <ThemedText type="bodyLg">Terms and Conditions</ThemedText>
          </Link>

          <Pressable onPress={signOut} style={styles.row}>
            <ThemedText type="bodyLg" themeColor="error">
              Sign Out
            </ThemedText>
          </Pressable>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 64,
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  content: {
    padding: Spacing.marginMobile,
    gap: Spacing.xl,
  },
  identity: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  section: { gap: Spacing.sm },
  row: { paddingVertical: Spacing.md },
});
