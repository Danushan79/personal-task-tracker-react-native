import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

/** Inline error banner — "no toasts, no alerts" (SCREEN_ANALYSIS.md, every screen's error state). */
export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.errorContainer }]}>
      <Icon name="error" size={20} color={theme.onErrorContainer} />
      <ThemedText type="bodyMd" style={[styles.message, { color: theme.onErrorContainer }]}>
        {message}
      </ThemedText>
      {onRetry && (
        <Pressable onPress={onRetry} hitSlop={8}>
          <ThemedText type="labelMd" style={{ color: theme.onErrorContainer }}>
            Retry
          </ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.base,
  },
  message: {
    flex: 1,
  },
});
