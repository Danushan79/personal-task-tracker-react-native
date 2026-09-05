import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { elevation, Radius, Spacing, tint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Category } from '@/types/api';

export interface CategoryRowProps {
  category: Category;
  onPress: () => void;
  onOverflow: () => void;
}

export function CategoryRow({ category, onPress, onOverflow }: CategoryRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        elevation(1),
        { backgroundColor: theme.surfaceContainerLowest, borderColor: theme.outlineVariant },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: tint(category.color, 0.12) }]}>
        <Icon name={category.icon} size={24} color={category.color} filled />
      </View>
      <View style={styles.body}>
        <ThemedText type="headlineMd">{category.name}</ThemedText>
        <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
          {category.taskCount === 1 ? '1 task' : `${category.taskCount} tasks`}
        </ThemedText>
      </View>
      <Pressable onPress={onOverflow} hitSlop={8} style={styles.overflow} accessibilityLabel="More options">
        <Icon name="more_vert" size={24} color={theme.onSurfaceVariant} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  overflow: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
