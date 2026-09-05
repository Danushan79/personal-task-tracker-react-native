import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface TextFieldProps extends TextInputProps {
  leadingIcon?: IconName;
  trailing?: ReactNode;
  error?: string;
}

/**
 * The one text-field style, everywhere (D-M04): `surface` fill, radius 8, and a
 * transparent 2px bottom border that turns `primary` on focus.
 */
export function TextField({ leadingIcon, trailing, error, style, onFocus, onBlur, ...inputProps }: TextFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <View
        style={[
          styles.field,
          {
            backgroundColor: theme.surface,
            borderBottomColor: focused ? theme.primary : 'transparent',
          },
        ]}
      >
        {leadingIcon && <Icon name={leadingIcon} size={20} color={theme.onSurfaceVariant} />}
        <TextInput
          style={[styles.input, { color: theme.onSurface }, style]}
          placeholderTextColor={theme.outline}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {trailing}
      </View>
      {error && (
        <ThemedText type="labelMd" themeColor="error" style={styles.error}>
          {error}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderRadius: Radius.base,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderBottomWidth: 2,
  },
  input: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  error: {
    marginTop: Spacing.xs,
  },
});
