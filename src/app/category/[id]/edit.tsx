import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryForm, type CategoryFormValues } from '@/components/category/category-form';
import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useCategory, useUpdateCategory } from '@/hooks/use-categories';
import { useTheme } from '@/hooks/use-theme';

export default function EditCategoryScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const categoryQuery = useCategory(id);
  const updateCategory = useUpdateCategory(id);

  function handleSubmit(values: CategoryFormValues) {
    updateCategory.mutate(values, { onSuccess: () => router.back() });
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="arrow_back" size={24} color={theme.primary} />
          </Pressable>
          <ThemedText type="headlineMd" themeColor="primary">
            Edit Category
          </ThemedText>
        </View>
        {categoryQuery.data ? (
          <CategoryForm
            initialValues={categoryQuery.data}
            submitting={updateCategory.isPending}
            submitError={updateCategory.error}
            onSubmit={handleSubmit}
          />
        ) : (
          <View style={styles.loading}>
            <Skeleton height={48} radius={16} />
          </View>
        )}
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
  loading: {
    padding: Spacing.marginMobile,
  },
});
