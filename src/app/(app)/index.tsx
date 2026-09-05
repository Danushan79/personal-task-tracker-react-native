import { Link, router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/client';
import { ThemedView } from '@/components/themed-view';
import { SectionHeader } from '@/components/task/section-header';
import { SummaryTile } from '@/components/task/summary-tile';
import { TaskCard } from '@/components/task/task-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorBanner } from '@/components/ui/error-banner';
import { Fab } from '@/components/ui/fab';
import { Icon } from '@/components/ui/icon';
import { OfflinePill } from '@/components/ui/offline-pill';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useDashboard } from '@/hooks/use-dashboard';
import { useIsOnline } from '@/hooks/use-is-online';
import { useCompleteTask } from '@/hooks/use-tasks';
import { useTheme } from '@/hooks/use-theme';

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function DashboardScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const { data, isPending, isError, error, refetch, isRefetching } = useDashboard();
  const completeTask = useCompleteTask();
  const isOnline = useIsOnline();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <View style={styles.appBarLeft}>
            <Icon name="checklist" size={24} color={theme.primary} filled />
            <ThemedText type="headlineMd" themeColor="primary">
              TaskTracker
            </ThemedText>
          </View>
          <Link href="/profile" accessibilityLabel="Profile">
            <View style={[styles.avatar, { backgroundColor: theme.primaryContainer }]}>
              <ThemedText type="labelMd" style={{ color: theme.onPrimaryContainer }}>
                {user ? initials(user.name) : ''}
              </ThemedText>
            </View>
          </Link>
        </View>

        {!isOnline && <OfflinePill />}

        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={theme.primary}
            />
          }
        >
          {isError && (
            <ErrorBanner
              message={
                error instanceof ApiError
                  ? error.message
                  : "Can't reach the server. Check your connection."
              }
              onRetry={refetch}
            />
          )}

          {completeTask.isError && (
            <ErrorBanner message="Couldn't complete that task. Check your connection and try again." />
          )}

          {isPending ? (
            <DashboardSkeleton />
          ) : data ? (
            <DashboardContent data={data} onToggleComplete={(id) => completeTask.mutate(id)} />
          ) : null}
        </ScrollView>

        <Fab icon="add" onPress={() => router.push('/task/new')} style={styles.fab} />
      </SafeAreaView>
    </ThemedView>
  );
}

function DashboardSkeleton() {
  return (
    <View style={styles.section}>
      <View style={styles.tileGrid}>
        <Skeleton height={88} radius={12} style={styles.tileFlex} />
        <Skeleton height={88} radius={12} style={styles.tileFlex} />
      </View>
      <Skeleton height={72} radius={12} />
      <Skeleton height={72} radius={8} />
      <Skeleton height={72} radius={8} />
      <Skeleton height={72} radius={8} />
    </View>
  );
}

function DashboardContent({
  data,
  onToggleComplete,
}: {
  data: NonNullable<ReturnType<typeof useDashboard>['data']>;
  onToggleComplete: (id: string) => void;
}) {
  const { counts, sections } = data;
  const hasAnyActivity =
    counts.today > 0 ||
    counts.upcoming > 0 ||
    counts.overdue > 0 ||
    counts.completedToday > 0 ||
    counts.noDate > 0;

  if (!hasAnyActivity) {
    return (
      <EmptyState icon="task_alt" title="No tasks yet" description="Tap + to add your first task" />
    );
  }

  if (sections.length === 0) {
    return (
      <EmptyState icon="check_circle" title="All caught up" description="Nothing due today." />
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.tileGrid}>
        <View style={styles.tileFlex}>
          <SummaryTile label="Today" value={counts.today} />
        </View>
        <View style={styles.tileFlex}>
          <SummaryTile label="Upcoming" value={counts.upcoming} />
        </View>
      </View>
      {counts.overdue > 0 && <SummaryTile label="Overdue" value={counts.overdue} error />}

      {sections.map((section) => (
        <View key={section.key} style={styles.section}>
          <SectionHeader
            title={section.label}
            error={section.key === 'overdue'}
            viewAllCount={section.total > section.items.length ? section.total : undefined}
            onViewAll={() =>
              router.push({ pathname: '/(app)/tasks', params: { bucket: section.key } })
            }
          />
          {section.items.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
              onToggleComplete={() => onToggleComplete(task.id)}
            />
          ))}
        </View>
      ))}
    </View>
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
  appBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.marginMobile,
    paddingTop: Spacing.lg,
    paddingBottom: 96,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  tileGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tileFlex: {
    flex: 1,
  },
  fab: {
    bottom: 96,
  },
});
