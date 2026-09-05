import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing, tint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type StatusBadgeVariant = 'high-priority' | 'completed' | 'overdue';

export interface StatusBadgeProps {
  variant: StatusBadgeVariant;
}

/** Task Details' badge row — a plain pending task shows none of these (gap G12). */
export function StatusBadge({ variant }: StatusBadgeProps) {
  const theme = useTheme();

  const config: Record<StatusBadgeVariant, { label: string; icon?: IconName; background: string; color: string }> = {
    'high-priority': {
      label: 'High Priority',
      background: theme.surfaceContainerHigh,
      color: theme.onSurfaceVariant,
    },
    completed: {
      label: 'Completed',
      icon: 'check_circle',
      background: tint(theme.primary, 0.1),
      color: theme.primary,
    },
    overdue: {
      label: 'Overdue',
      icon: 'warning',
      background: theme.errorContainer,
      color: theme.onErrorContainer,
    },
  };

  const { label, icon, background, color } = config[variant];

  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      {icon && <Icon name={icon} size={14} color={color} filled />}
      <ThemedText type="labelMd" style={{ color }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
});
