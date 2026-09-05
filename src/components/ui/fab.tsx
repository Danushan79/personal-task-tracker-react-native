import { useState } from 'react';
import { Animated, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { elevation, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface FabProps {
  icon: IconName;
  onPress: () => void;
  /** Override the default bottom-right position — e.g. to sit above a tab bar. */
  style?: StyleProp<ViewStyle>;
}

/** 56x56, `Radius.full`, elevation 3 — DESIGN_SYSTEM.md §8. */
export function Fab({ icon, onPress, style }: FabProps) {
  const theme = useTheme();
  const [scale] = useState(() => new Animated.Value(1));

  function animateTo(value: number) {
    Animated.timing(scale, { toValue: value, duration: 100, useNativeDriver: true }).start();
  }

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(0.95)}
      onPressOut={() => animateTo(1)}
      style={[styles.position, style]}
      accessibilityRole="button"
    >
      <Animated.View style={[styles.fab, elevation(3), { backgroundColor: theme.primary, transform: [{ scale }] }]}>
        <Icon name={icon} size={24} color={theme.onPrimary} filled />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  position: {
    position: 'absolute',
    right: Spacing.md,
    bottom: Spacing.md,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
