import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { elevation, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface SummaryTileProps {
  label: string;
  value: number;
  /** The Overdue tile: error-container fill, value in error. */
  error?: boolean;
  onPress?: () => void;
}

/** `surfaceContainer`, radius 12, padding md, elevation 1 (DESIGN_SYSTEM.md §8). */
export function SummaryTile({ label, value, error = false, onPress }: SummaryTileProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.tile, elevation(1), { backgroundColor: error ? theme.errorContainer : theme.surfaceContainer }]}
    >
      <View>
        <ThemedText type="labelMd" themeColor="onSurfaceVariant" style={styles.label}>
          {label.toUpperCase()}
        </ThemedText>
        <ThemedText type="headlineLgMobile" style={{ color: error ? theme.error : theme.onSurface }}>
          {value}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  label: {
    letterSpacing: 1,
  },
});
