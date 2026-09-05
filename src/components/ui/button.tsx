import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ButtonVariant = 'primary' | 'outlined' | 'text';

export interface ButtonProps {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  trailingIcon?: ReactNode;
}

/** Primary (filled pill), outlined, and text buttons — DESIGN_SYSTEM.md §8. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  trailingIcon,
}: ButtonProps) {
  const theme = useTheme();
  const [scale] = useState(() => new Animated.Value(1));
  const isDisabled = disabled || loading;

  function animateTo(value: number) {
    Animated.timing(scale, { toValue: value, duration: 100, useNativeDriver: true }).start();
  }

  const backgroundColor =
    variant === 'primary' ? theme.primary : variant === 'outlined' ? theme.surface : 'transparent';
  const textColor = variant === 'primary' ? theme.onPrimary : theme.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      onPressIn={() => animateTo(0.95)}
      onPressOut={() => animateTo(1)}
      hitSlop={variant === 'text' ? 8 : undefined}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      <Animated.View
        style={[
          styles.content,
          variant !== 'text' && styles.filled,
          {
            backgroundColor,
            borderWidth: variant === 'outlined' ? 1 : 0,
            borderColor: theme.outline,
            transform: [{ scale }],
            opacity: isDisabled ? 0.5 : 1,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <>
            <ThemedText type="labelMd" style={{ color: textColor }}>
              {label}
            </ThemedText>
            {trailingIcon}
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  filled: {
    height: 48,
    minWidth: 48,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
  },
});
