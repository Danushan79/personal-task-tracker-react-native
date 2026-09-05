import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Gap G11: the design links to Terms and Conditions with no designed target.
// Default per ai/PRD.md §7: a static in-app screen with placeholder copy.
export default function TermsScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="arrow_back" size={24} color={theme.onSurface} />
          </Pressable>
          <ThemedText type="headlineMd">Terms and Conditions</ThemedText>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
            This is placeholder copy. The real Terms and Conditions will be supplied by the
            app owner before launch.
          </ThemedText>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 64,
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  content: {
    padding: Spacing.marginMobile,
  },
});
