import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { Checkbox } from '@/components/ui/checkbox';
import { ThemedText } from '@/components/ui/themed-text';
import { elevation, Radius, Spacing, tint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Task } from '@/types/api';
import { formatDueLabel, getDeviceTimeZone } from '@/utils/date';

export interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onToggleComplete: (nextChecked: boolean) => void;
}

/**
 * The most reused component in the app (Dashboard, Tasks list) — SCREEN_ANALYSIS.md §3.
 * The overdue accent is a left border, never a tinted background; the checkbox swallows
 * its own tap so the card's press only navigates.
 */
export function TaskCard({ task, onPress, onToggleComplete }: TaskCardProps) {
  const theme = useTheme();
  const isComplete = task.status === 'completed';
  const [titleColor] = useState(() => new Animated.Value(isComplete ? 1 : 0));

  useEffect(() => {
    Animated.timing(titleColor, { toValue: isComplete ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [isComplete, titleColor]);

  const animatedTitleColor = titleColor.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.onSurface, theme.onSurfaceVariant],
  });

  const timeLabel = formatDueLabel(task.dueAt, task.hasTime, getDeviceTimeZone());
  const timeColor = task.isOverdue ? theme.error : theme.onSurfaceVariant;

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        elevation(1),
        {
          backgroundColor: theme.surface,
          borderLeftColor: task.isOverdue ? theme.error : 'transparent',
        },
      ]}
    >
      <Checkbox checked={isComplete} onChange={onToggleComplete} />
      <View style={styles.body}>
        <Animated.Text
          numberOfLines={2}
          style={[styles.title, { color: animatedTitleColor }, isComplete && styles.strikethrough]}
        >
          {task.title}
        </Animated.Text>
        <View style={styles.meta}>
          {task.category && (
            <View style={[styles.categoryPill, { backgroundColor: tint(task.category.color, 0.12) }]}>
              <ThemedText style={[styles.categoryLabel, { color: task.category.color }]}>
                {task.category.name}
              </ThemedText>
            </View>
          )}
          {timeLabel && (
            <ThemedText type="labelMd" style={{ color: timeColor }}>
              {timeLabel}
            </ThemedText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.base,
    padding: Spacing.md,
    borderLeftWidth: 2,
  },
  body: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0.1,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryPill: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  categoryLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    lineHeight: 14,
  },
});
