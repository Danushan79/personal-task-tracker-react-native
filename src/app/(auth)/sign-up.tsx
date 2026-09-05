import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

// Placeholder — the designed screen is built in M2.7 (ai/SCREEN_ANALYSIS.md §2).
export default function SignUpScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="headlineLgMobile">Sign Up</ThemedText>
        <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
          Placeholder — built out in M2.7.
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, padding: Spacing.marginMobile, gap: Spacing.md },
});
