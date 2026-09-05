import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryForm, type CategoryFormValues } from '@/components/category/category-form';
import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useCreateCategory } from '@/hooks/use-categories';
import { useTheme } from '@/hooks/use-theme';
import { setPendingCategorySelection } from '@/utils/pending-selection';

export default function NewCategoryScreen() {
  const theme = useTheme();
  const createCategory = useCreateCategory();

  function handleSubmit(values: CategoryFormValues) {
    createCategory.mutate(values, {
      onSuccess: (created) => {
        setPendingCategorySelection(created.id);
        router.back();
      },
    });
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="arrow_back" size={24} color={theme.primary} />
          </Pressable>
          <ThemedText type="headlineMd" themeColor="primary">
            New Category
          </ThemedText>
        </View>
        <CategoryForm
          submitting={createCategory.isPending}
          submitError={createCategory.error}
          onSubmit={handleSubmit}
        />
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
});
