import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Stand-in for a screen not yet built in its assigned phase — a back-button app bar plus a note. */
export function PlaceholderScreen({ title, builtIn }: { title: string; builtIn: string }) {
  const theme = useTheme();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="arrow_back" size={24} color={theme.onSurface} />
          </Pressable>
          <ThemedText type="headlineMd">{title}</ThemedText>
        </View>
        <View style={styles.content}>
          <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
            Built out in {builtIn}.
          </ThemedText>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 64,
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  content: {
    padding: Spacing.marginMobile,
  },
});
