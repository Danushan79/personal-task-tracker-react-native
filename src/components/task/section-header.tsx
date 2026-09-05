import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface SectionHeaderProps {
  title: string;
  /** The error variant — e.g. the Overdue section — gets a leading warning icon and error colour. */
  error?: boolean;
  /** Shown as "View all N" when the section has more items than are rendered. */
  viewAllCount?: number;
  onViewAll?: () => void;
}

export function SectionHeader({ title, error = false, viewAllCount, onViewAll }: SectionHeaderProps) {
  const theme = useTheme();
  const color = error ? theme.error : theme.onSurface;

  return (
    <View style={styles.row}>
      <View style={styles.titleRow}>
        {error && <Icon name="warning" size={20} color={theme.error} />}
        <ThemedText type="headlineMd" style={{ color }}>
          {title}
        </ThemedText>
      </View>
      {viewAllCount !== undefined && onViewAll && (
        <Pressable onPress={onViewAll} hitSlop={8}>
          <ThemedText type="labelMd" themeColor="primary">
            View all {viewAllCount}
          </ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
});
