import { Link, router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/client';
import { CategoryRow } from '@/components/category/category-row';
import { ThemedView } from '@/components/themed-view';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorBanner } from '@/components/ui/error-banner';
import { Fab } from '@/components/ui/fab';
import { Icon } from '@/components/ui/icon';
import { OfflinePill } from '@/components/ui/offline-pill';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useCategories, useDeleteCategory } from '@/hooks/use-categories';
import { useIsOnline } from '@/hooks/use-is-online';
import { useTheme } from '@/hooks/use-theme';
import type { Category } from '@/types/api';

type Sheet =
  | { kind: 'none' }
  | { kind: 'overflow'; category: Category }
  | { kind: 'delete'; category: Category }
  | { kind: 'reassign'; category: Category };

export default function CategoriesScreen() {
  const theme = useTheme();
  const { data, isPending, isError, error, refetch, isRefetching } = useCategories();
  const deleteCategory = useDeleteCategory();
  const isOnline = useIsOnline();
  const [sheet, setSheet] = useState<Sheet>({ kind: 'none' });
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const categories = data?.items ?? [];

  function closeSheet() {
    setSheet({ kind: 'none' });
    setDeleteError(null);
  }

  function confirmDelete(reassignTo?: string) {
    if (sheet.kind !== 'delete' && sheet.kind !== 'reassign') return;
    const { category } = sheet;
    deleteCategory.mutate(
      { id: category.id, params: reassignTo ? { reassignTo } : undefined },
      {
        onSuccess: closeSheet,
        onError: (err) => {
          setDeleteError(err instanceof ApiError ? err.message : "Can't reach the server. Check your connection.");
        },
      },
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <Pressable onPress={() => router.push('/profile')} hitSlop={12} accessibilityLabel="Menu">
            <Icon name="menu" size={24} color={theme.onSurface} />
          </Pressable>
          <ThemedText type="headlineMd" themeColor="primary">
            TaskTracker
          </ThemedText>
          <Link href="/profile" accessibilityLabel="Profile">
            <View style={[styles.avatar, { backgroundColor: theme.primaryContainer }]} />
          </Link>
        </View>

        {!isOnline && <OfflinePill />}

        <View style={styles.pageHeading}>
          <ThemedText type="headlineLgMobile">Categories</ThemedText>
          <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
            Manage your task spaces
          </ThemedText>
        </View>

        {isError && (
          <View style={styles.bannerPadding}>
            <ErrorBanner
              message={error instanceof ApiError ? error.message : "Can't reach the server. Check your connection."}
              onRetry={refetch}
            />
          </View>
        )}

        {isPending ? (
          <View style={styles.content}>
            <Skeleton height={80} radius={24} />
            <Skeleton height={80} radius={24} />
            <Skeleton height={80} radius={24} />
            <Skeleton height={80} radius={24} />
          </View>
        ) : categories.length === 0 ? (
          <EmptyState
            icon="category"
            title="No categories yet"
            description="Categories help you group related tasks"
            actionLabel="New Category"
            onAction={() => router.push('/category/new')}
          />
        ) : (
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.primary} />}
            renderItem={({ item }) => (
              <CategoryRow
                category={item}
                onPress={() => router.push({ pathname: '/(app)/tasks', params: { categoryId: item.id } })}
                onOverflow={() => setSheet({ kind: 'overflow', category: item })}
              />
            )}
          />
        )}

        <Fab icon="add" onPress={() => router.push('/category/new')} style={styles.fab} />
      </SafeAreaView>

      <BottomSheet visible={sheet.kind === 'overflow'} onClose={closeSheet}>
        {sheet.kind === 'overflow' && (
          <>
            <Pressable
              style={styles.sheetRow}
              onPress={() => {
                router.push({ pathname: '/category/[id]/edit', params: { id: sheet.category.id } });
                closeSheet();
              }}
            >
              <Icon name="edit" size={20} color={theme.onSurface} />
              <ThemedText type="bodyLg">Edit</ThemedText>
            </Pressable>
            <Pressable
              style={styles.sheetRow}
              onPress={() => setSheet({ kind: 'delete', category: sheet.category })}
            >
              <Icon name="delete" size={20} color={theme.error} />
              <ThemedText type="bodyLg" themeColor="error">
                Delete
              </ThemedText>
            </Pressable>
          </>
        )}
      </BottomSheet>

      <BottomSheet visible={sheet.kind === 'delete'} onClose={closeSheet}>
        {sheet.kind === 'delete' && (
          <>
            {deleteError && <ErrorBanner message={deleteError} />}
            <ThemedText type="headlineMd" style={styles.centered}>
              Delete {sheet.category.name}?
            </ThemedText>
            {sheet.category.taskCount > 0 && (
              <ThemedText type="bodyMd" themeColor="onSurfaceVariant" style={styles.centered}>
                {sheet.category.taskCount === 1 ? '1 task is' : `${sheet.category.taskCount} tasks are`} in this
                category.
              </ThemedText>
            )}
            <View style={styles.sheetActions}>
              {sheet.category.taskCount > 0 ? (
                <>
                  <Button
                    label="Move tasks to..."
                    variant="outlined"
                    onPress={() => setSheet({ kind: 'reassign', category: sheet.category })}
                  />
                  <Button label="Remove the category only" onPress={() => confirmDelete()} loading={deleteCategory.isPending} />
                </>
              ) : (
                <Button label="Delete Category" onPress={() => confirmDelete()} loading={deleteCategory.isPending} />
              )}
              <Button label="Cancel" variant="text" onPress={closeSheet} />
            </View>
          </>
        )}
      </BottomSheet>

      <BottomSheet visible={sheet.kind === 'reassign'} onClose={closeSheet}>
        {sheet.kind === 'reassign' && (
          <>
            {deleteError && <ErrorBanner message={deleteError} />}
            <ThemedText type="headlineMd" style={styles.centered}>
              Move tasks to...
            </ThemedText>
            {categories
              .filter((c) => c.id !== sheet.category.id)
              .map((c) => (
                <Pressable key={c.id} style={styles.sheetRow} onPress={() => confirmDelete(c.id)}>
                  <Icon name={c.icon} size={20} color={c.color} />
                  <ThemedText type="bodyLg">{c.name}</ThemedText>
                </Pressable>
              ))}
          </>
        )}
      </BottomSheet>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  pageHeading: {
    padding: Spacing.marginMobile,
    paddingBottom: Spacing.lg,
    gap: Spacing.xs,
  },
  bannerPadding: {
    paddingHorizontal: Spacing.marginMobile,
    paddingBottom: Spacing.sm,
  },
  content: {
    paddingHorizontal: Spacing.marginMobile,
    paddingBottom: 96,
    gap: Spacing.md,
  },
  fab: { bottom: 96 },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  centered: { textAlign: 'center' },
  sheetActions: { gap: Spacing.sm, marginTop: Spacing.lg },
});
