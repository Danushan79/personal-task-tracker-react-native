import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface CategoryPillProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

/**
 * The selectable pill — Create Task's pill row and the Tasks list filter row
 * (DESIGN_SYSTEM.md §8). Not the small in-card tag TaskCard renders — that one uses the
 * category's own colour and a smaller size, per SCREEN_ANALYSIS.md §3.
 */
export function CategoryPill({ label, selected, onPress }: CategoryPillProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        {
          backgroundColor: selected ? theme.primaryContainer : theme.surface,
          borderWidth: selected ? 0 : 1,
          borderColor: theme.outlineVariant,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <ThemedText type="labelMd" style={{ color: selected ? theme.onPrimaryContainer : theme.onSurface }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
});
