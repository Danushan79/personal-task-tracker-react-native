import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Persistent pill shown under the app bar while offline — cached data stays visible below it (NFR-10). */
export function OfflinePill() {
  const theme = useTheme();

  return (
    <View style={[styles.pill, { backgroundColor: theme.surfaceContainerHigh }]}>
      <Icon name="error" size={16} color={theme.onSurfaceVariant} />
      <ThemedText type="labelMd" themeColor="onSurfaceVariant">
        Offline — showing cached data
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    marginHorizontal: Spacing.marginMobile,
    marginTop: Spacing.sm,
  },
});
