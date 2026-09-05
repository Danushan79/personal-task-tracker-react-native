import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/client';
import { ThemedView } from '@/components/themed-view';
import { CategoryPill } from '@/components/task/category-pill';
import { SectionHeader } from '@/components/task/section-header';
import { TaskCard } from '@/components/task/task-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorBanner } from '@/components/ui/error-banner';
import { Fab } from '@/components/ui/fab';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useCategories } from '@/hooks/use-categories';
import { useCompleteTask, useReopenTask, useTaskList } from '@/hooks/use-tasks';
import { useTheme } from '@/hooks/use-theme';
import type { Task, TaskBucket } from '@/types/api';
import { getDeviceTimeZone, groupTasksByBucket, type TaskGroupKey } from '@/utils/date';

const GROUP_LABELS: Record<TaskGroupKey, string> = {
  overdue: 'Overdue',
  today: 'Today',
  tomorrow: 'Tomorrow',
  thisWeek: 'This Week',
  later: 'Later',
  noDate: 'No date',
};

const GROUP_ORDER: TaskGroupKey[] = ['overdue', 'today', 'tomorrow', 'thisWeek', 'later', 'noDate'];

type Row =
  | { kind: 'section'; key: string; label: string; error?: boolean }
  | { kind: 'task'; key: string; task: Task };

export default function TasksScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ categoryId?: string; bucket?: TaskBucket }>();

  const [tab, setTab] = useState<'active' | 'completed'>('active');
  const [categoryId, setCategoryId] = useState<string | undefined>(params.categoryId);
  const [bucketFilter, setBucketFilter] = useState<TaskBucket | undefined>(params.bucket);

  const categoriesQuery = useCategories();
  const completeTask = useCompleteTask();
  const reopenTask = useReopenTask();

  const listParams = useMemo(() => {
    if (tab === 'completed') {
      return { bucket: 'completed' as const, categoryId };
    }
    return { bucket: bucketFilter, status: 'pending' as const, categoryId };
  }, [tab, bucketFilter, categoryId]);

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    isRefetching,
  } = useTaskList(listParams);

  const tasks = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);

  const rows: Row[] = useMemo(() => {
    if (bucketFilter || tab === 'completed') {
      return tasks.map((task) => ({ kind: 'task', key: task.id, task }));
    }

    const groups = groupTasksByBucket(tasks, getDeviceTimeZone());
    const result: Row[] = [];
    for (const key of GROUP_ORDER) {
      const items = groups[key];
      if (items.length === 0) continue;
      result.push({ kind: 'section', key, label: GROUP_LABELS[key], error: key === 'overdue' });
      items.forEach((task) => result.push({ kind: 'task', key: task.id, task }));
    }
    return result;
  }, [tasks, bucketFilter, tab]);

  const selectedCategoryName = categoriesQuery.data?.items.find((c) => c.id === categoryId)?.name;

  function clearFilters() {
    setCategoryId(undefined);
    setBucketFilter(undefined);
  }

  function toggleComplete(task: Task) {
    if (task.status === 'completed') {
      reopenTask.mutate(task.id);
    } else {
      completeTask.mutate(task.id);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <ThemedText type="headlineMd">Tasks</ThemedText>
        </View>

        <View style={styles.segmented}>
          <SegmentButton
            label="Active"
            selected={tab === 'active'}
            onPress={() => setTab('active')}
          />
          <SegmentButton
            label="Completed"
            selected={tab === 'completed'}
            onPress={() => setTab('completed')}
          />
        </View>

        {categoriesQuery.data && categoriesQuery.data.items.length > 0 && (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categoriesQuery.data.items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.chipRow}
            renderItem={({ item }) => (
              <CategoryPill
                label={item.name}
                selected={categoryId === item.id}
                onPress={() => setCategoryId(categoryId === item.id ? undefined : item.id)}
              />
            )}
          />
        )}

        {bucketFilter && (
          <Pressable onPress={() => setBucketFilter(undefined)} style={styles.clearFilterRow}>
            <ThemedText type="labelMd" themeColor="primary">
              Filtered by {bucketFilter} — Clear filter
            </ThemedText>
          </Pressable>
        )}

        {isError && (
          <View style={styles.bannerPadding}>
            <ErrorBanner
              message={
                error instanceof ApiError
                  ? error.message
                  : "Can't reach the server. Check your connection."
              }
              onRetry={refetch}
            />
          </View>
        )}

        {isPending ? (
          <View style={styles.content}>
            <Skeleton height={72} radius={8} />
            <Skeleton height={72} radius={8} />
            <Skeleton height={72} radius={8} />
          </View>
        ) : tasks.length === 0 ? (
          categoryId || bucketFilter ? (
            <EmptyState
              icon="category"
              title={`No tasks${selectedCategoryName ? ` in ${selectedCategoryName}` : ''}`}
              actionLabel="Clear filter"
              onAction={clearFilters}
            />
          ) : tab === 'completed' ? (
            <EmptyState icon="check_circle" title="Nothing completed yet" />
          ) : (
            <EmptyState icon="task_alt" title="No tasks yet" description="Tap + to add one" />
          )
        ) : (
          <FlatList
            data={rows}
            keyExtractor={(row) => row.key}
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                tintColor={theme.primary}
              />
            }
            onEndReachedThreshold={0.4}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
            ListFooterComponent={isFetchingNextPage ? <Skeleton height={72} radius={8} /> : null}
            renderItem={({ item }) =>
              item.kind === 'section' ? (
                <SectionHeader title={item.label} error={item.error} />
              ) : (
                <TaskCard
                  task={item.task}
                  onPress={() =>
                    router.push({ pathname: '/task/[id]', params: { id: item.task.id } })
                  }
                  onToggleComplete={() => toggleComplete(item.task)}
                />
              )
            }
          />
        )}

        <Fab icon="add" onPress={() => router.push('/task/new')} style={styles.fab} />
      </SafeAreaView>
    </ThemedView>
  );
}

function SegmentButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.segmentButton, selected && { backgroundColor: theme.primaryContainer }]}
    >
      <ThemedText
        type="labelMd"
        style={{ color: selected ? theme.onPrimaryContainer : theme.onSurfaceVariant }}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  appBar: {
    height: 64,
    justifyContent: 'center',
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  segmented: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.marginMobile,
    paddingVertical: Spacing.sm,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: 999,
  },
  chipRow: {
    gap: Spacing.sm,
    paddingHorizontal: Spacing.marginMobile,
    paddingBottom: Spacing.sm,
  },
  clearFilterRow: {
    paddingHorizontal: Spacing.marginMobile,
    paddingBottom: Spacing.sm,
  },
  bannerPadding: {
    paddingHorizontal: Spacing.marginMobile,
    paddingBottom: Spacing.sm,
  },
  content: {
    padding: Spacing.marginMobile,
    paddingBottom: 96,
    gap: Spacing.sm,
  },
  fab: {
    bottom: 96,
  },
});
