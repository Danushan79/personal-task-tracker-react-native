import { Pressable, StyleSheet, View } from 'react-native';
// Internal path — expo-router doesn't re-export BottomTabBarProps from its public entry yet.
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs';

import { Icon, type IconName } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TAB_ICONS: Record<string, IconName> = {
  index: 'dashboard',
  tasks: 'checklist',
  categories: 'category',
};

const TAB_LABELS: Record<string, string> = {
  index: 'Dashboard',
  tasks: 'Tasks',
  categories: 'Categories',
};

/** Custom bottom tab bar — height 80, surface + 1px top border, active = primaryContainer pill (DESIGN_SYSTEM.md §8). */
export function AppTabBar({ state, navigation, insets }: BottomTabBarProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.surface,
          borderTopColor: theme.outlineVariant,
          height: 80 + insets.bottom,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const icon = TAB_ICONS[route.name] ?? 'dashboard';
        const label = TAB_LABELS[route.name] ?? route.name;

        function onPress() {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={styles.item}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={label}
          >
            <View style={[styles.pill, isFocused && { backgroundColor: theme.primaryContainer }]}>
              <Icon
                name={icon}
                size={24}
                filled={isFocused}
                color={isFocused ? theme.onPrimaryContainer : theme.onSurfaceVariant}
              />
            </View>
            <ThemedText type="labelMd" themeColor={isFocused ? 'primary' : 'onSurfaceVariant'}>
              {label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
});
