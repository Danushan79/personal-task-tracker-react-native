import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** 24x24 visual inside a 48x48 hit area (DESIGN_SYSTEM.md §8, §9 accessibility floor). */
export function Checkbox({ checked, onChange, disabled = false }: CheckboxProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={() => onChange(!checked)}
      disabled={disabled}
      style={styles.hitArea}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: checked ? theme.primary : 'transparent',
            borderColor: checked ? theme.primary : theme.outline,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        {checked && <Icon name="check" size={16} color={theme.onPrimary} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  box: {
    width: 24,
    height: 24,
    borderRadius: Radius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
