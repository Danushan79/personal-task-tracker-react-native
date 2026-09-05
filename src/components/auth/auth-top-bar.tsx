import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Pinned top bar shared by Sign In and Sign Up — icon + wordmark, no back button, no nav. */
export function AuthTopBar() {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Icon name="task_alt" size={24} color={theme.primary} filled />
      <ThemedText type="headlineMd" themeColor="primary">
        TaskTracker
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.marginMobile,
    height: 64,
  },
});
