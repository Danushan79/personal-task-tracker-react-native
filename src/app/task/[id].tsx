import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/client';
import { taskApi } from '@/api/task.api';
import { ThemedView } from '@/components/themed-view';
import { StatusBadge } from '@/components/task/status-badge';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { ErrorBanner } from '@/components/ui/error-banner';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useCompleteTask, useReopenTask, useTask } from '@/hooks/use-tasks';
import { useTheme } from '@/hooks/use-theme';
import { cancelTaskNotification, syncTaskNotification } from '@/services/task-notifications';
import { formatDueLabel, getDeviceTimeZone, toApiDateString, toApiTimeString } from '@/utils/date';

const RECURRENCE_LABELS: Record<string, string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

export default function TaskDetailsScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: task, isPending, isError, error, refetch } = useTask(id);
  const completeTask = useCompleteTask();
  const reopenTask = useReopenTask();

  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [showReschedulePicker, setShowReschedulePicker] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  function invalidateAfterMutation() {
    queryClient.invalidateQueries({ queryKey: ['task', id] });
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  }

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await taskApi.remove(id);
      void cancelTaskNotification(id);
      invalidateAfterMutation();
      router.back();
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : "Can't reach the server. Check your connection.",
      );
      setDeleting(false);
    }
  }

  async function handleReschedule(event: DateTimePickerEvent, selected?: Date) {
    setShowReschedulePicker(false);
    if (event.type !== 'set' || !selected || !task) return;

    try {
      const rescheduled = await taskApi.reschedule(id, {
        dueDate: toApiDateString(selected),
        dueTime: task.hasTime ? toApiTimeString(selected) : undefined,
      });
      void syncTaskNotification(rescheduled);
      invalidateAfterMutation();
    } catch (err) {
      setRescheduleError(
        err instanceof ApiError ? err.message : "Can't reach the server. Check your connection.",
      );
    }
  }

  function handleToggleComplete() {
    if (!task) return;
    if (task.status === 'completed') {
      reopenTask.mutate(task.id, { onSuccess: invalidateAfterMutation });
    } else {
      completeTask.mutate(task.id, { onSuccess: invalidateAfterMutation });
    }
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <TaskDetailsHeader onDelete={undefined} onEdit={undefined} />
          <View style={styles.centeredContent}>
            <ThemedText type="headlineMd" style={styles.centered}>
              {notFound ? 'This task no longer exists.' : 'Something went wrong.'}
            </ThemedText>
            <Button label="Back to tasks" variant="outlined" onPress={() => router.back()} />
            {!notFound && <Button label="Retry" variant="text" onPress={() => refetch()} />}
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (isPending || !task) {
    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <TaskDetailsHeader onDelete={undefined} onEdit={undefined} />
          <View style={styles.content}>
            <Skeleton width={120} height={24} radius={999} />
            <Skeleton height={32} radius={8} />
            <Skeleton height={20} radius={8} width="60%" />
            <View style={styles.cardGrid}>
              <Skeleton height={96} radius={16} style={styles.cardFlex} />
              <Skeleton height={96} radius={16} style={styles.cardFlex} />
            </View>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  const timeZone = getDeviceTimeZone();
  const originalDue = task.originalDueAt
    ? formatDueLabel(task.originalDueAt, task.hasTime, timeZone)
    : null;
  const currentDue = task.dueAt ? formatDueLabel(task.dueAt, task.hasTime, timeZone) : null;
  const wasRescheduled = task.originalDueAt !== task.dueAt;

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <TaskDetailsHeader
          onEdit={() => router.push({ pathname: '/task/[id]/edit', params: { id } })}
          onDelete={() => setShowDeleteSheet(true)}
        />

        <ScrollView contentContainerStyle={styles.content}>
          {rescheduleError && <ErrorBanner message={rescheduleError} />}

          <View style={styles.badgeRow}>
            {task.priority === 'high' && <StatusBadge variant="high-priority" />}
            {task.status === 'completed' && <StatusBadge variant="completed" />}
            {task.isOverdue && <StatusBadge variant="overdue" />}
          </View>

          <ThemedText type="headlineLgMobile">{task.title}</ThemedText>

          {task.description && (
            <ThemedText type="bodyLg" themeColor="onSurfaceVariant">
              {task.description}
            </ThemedText>
          )}

          {task.lateCompletion?.isLate && (
            <View style={[styles.lateAlert, { backgroundColor: theme.errorContainer }]}>
              <View style={[styles.lateAlertIcon, { backgroundColor: theme.error }]}>
                <Icon name="error" size={20} color={theme.onError} filled />
              </View>
              <View style={styles.lateAlertBody}>
                <ThemedText type="bodyLg" style={[styles.bold, { color: theme.onErrorContainer }]}>
                  Late Completion
                </ThemedText>
                <ThemedText type="bodyMd" style={{ color: theme.onErrorContainer }}>
                  This task was marked complete on{' '}
                  <ThemedText
                    type="bodyMd"
                    style={[styles.bold, { color: theme.onErrorContainer }]}
                  >
                    {task.lateCompletion.completedOn}
                  </ThemedText>
                  , which is{' '}
                  <ThemedText
                    type="bodyMd"
                    style={[styles.bold, { color: theme.onErrorContainer }]}
                  >
                    {task.lateCompletion.daysLate === 1
                      ? '1 day'
                      : `${task.lateCompletion.daysLate} days`}
                  </ThemedText>{' '}
                  past the original deadline.
                </ThemedText>
              </View>
            </View>
          )}

          <View style={styles.cardGrid}>
            {task.category && (
              <DetailCard style={styles.cardFlex} label="Category">
                <View style={styles.categoryRow}>
                  <View
                    style={[styles.categoryIconCircle, { backgroundColor: task.category.color }]}
                  >
                    <Icon name={task.category.icon} size={18} color="#ffffff" filled />
                  </View>
                  <ThemedText type="bodyLg" style={styles.bold}>
                    {task.category.name}
                  </ThemedText>
                </View>
              </DetailCard>
            )}

            {task.recurrence !== 'none' && (
              <DetailCard style={styles.cardFlex} label="Repeats">
                <View style={styles.categoryRow}>
                  <View
                    style={[
                      styles.categoryIconCircle,
                      { backgroundColor: theme.surfaceContainerHigh },
                    ]}
                  >
                    <Icon name="autorenew" size={18} color={theme.onSurfaceVariant} />
                  </View>
                  <ThemedText type="bodyLg" style={styles.bold}>
                    {RECURRENCE_LABELS[task.recurrence]}
                  </ThemedText>
                </View>
              </DetailCard>
            )}
          </View>

          {originalDue && (
            <DetailCard label="Original Deadline">
              <View style={styles.originalDueRow}>
                <View style={styles.originalDuePart}>
                  <Icon name="calendar_today" size={16} color={theme.onSurfaceVariant} />
                  <ThemedText type="bodyMd">{originalDue}</ThemedText>
                </View>
                {task.hasTime && (
                  <>
                    <View style={[styles.divider, { backgroundColor: theme.outlineVariant }]} />
                    <View style={styles.originalDuePart}>
                      <Icon name="schedule" size={16} color={theme.onSurfaceVariant} />
                      <ThemedText type="bodyMd">
                        {toApiTimeString(new Date(task.originalDueAt!))}
                      </ThemedText>
                    </View>
                  </>
                )}
              </View>
              {wasRescheduled && currentDue && (
                <ThemedText
                  type="labelMd"
                  themeColor="onSurfaceVariant"
                  style={styles.rescheduledNote}
                >
                  Rescheduled to {currentDue}
                </ThemedText>
              )}
            </DetailCard>
          )}
        </ScrollView>

        <View
          style={[
            styles.actionBar,
            { backgroundColor: theme.surface, borderTopColor: theme.outlineVariant },
          ]}
        >
          <View style={styles.actionButton}>
            <Button
              label="Reschedule"
              variant="outlined"
              onPress={() => setShowReschedulePicker(true)}
              trailingIcon={<Icon name="event_repeat" size={18} color={theme.onSurface} />}
            />
          </View>
          <View style={styles.actionButton}>
            <Button
              label={task.status === 'completed' ? 'Mark Incomplete' : 'Mark Complete'}
              onPress={handleToggleComplete}
              loading={completeTask.isPending || reopenTask.isPending}
              trailingIcon={
                <Icon
                  name={task.status === 'completed' ? 'undo' : 'check'}
                  size={18}
                  color={theme.onPrimary}
                />
              }
            />
          </View>
        </View>
      </SafeAreaView>

      {showReschedulePicker && (
        <DateTimePicker
          value={task.dueAt ? new Date(task.dueAt) : new Date()}
          mode="date"
          onChange={handleReschedule}
        />
      )}

      <BottomSheet visible={showDeleteSheet} onClose={() => setShowDeleteSheet(false)}>
        {deleteError && <ErrorBanner message={deleteError} />}
        <View style={[styles.deleteIconCircle, { backgroundColor: theme.errorContainer }]}>
          <Icon name="delete_forever" size={24} color={theme.error} />
        </View>
        <ThemedText type="headlineMd" style={styles.centered}>
          Delete this task?
        </ThemedText>
        <ThemedText type="bodyMd" themeColor="onSurfaceVariant" style={styles.centered}>
          This action is permanent and cannot be undone.
        </ThemedText>
        <View style={styles.discardActions}>
          <Button label="Delete Task" onPress={handleDelete} loading={deleting} />
          <Button label="Cancel" variant="text" onPress={() => setShowDeleteSheet(false)} />
        </View>
      </BottomSheet>
    </ThemedView>
  );
}

function TaskDetailsHeader({ onEdit, onDelete }: { onEdit?: () => void; onDelete?: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.header, { borderBottomColor: theme.outlineVariant }]}>
      <Pressable
        onPress={() => router.back()}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Icon name="arrow_back" size={24} color={theme.onSurface} />
      </Pressable>
      <View style={styles.headerRight}>
        {onEdit && (
          <Pressable
            onPress={onEdit}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Edit"
          >
            <Icon name="edit" size={24} color={theme.onSurface} />
          </Pressable>
        )}
        {onDelete && (
          <Pressable
            onPress={onDelete}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Delete"
          >
            <Icon name="delete" size={24} color={theme.error} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

function DetailCard({
  label,
  children,
  style,
}: {
  label: string;
  children: ReactNode;
  style?: object;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.detailCard,
        style,
        { backgroundColor: theme.surfaceContainerLowest, borderColor: theme.outlineVariant },
      ]}
    >
      <ThemedText type="labelMd" themeColor="onSurfaceVariant" style={styles.detailCardLabel}>
        {label.toUpperCase()}
      </ThemedText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  headerRight: { flexDirection: 'row', gap: Spacing.lg },
  content: {
    padding: Spacing.marginMobile,
    gap: Spacing.md,
    paddingBottom: 96,
  },
  centeredContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  centered: { textAlign: 'center' },
  bold: { fontFamily: 'Inter_700Bold' },
  badgeRow: { flexDirection: 'row', gap: Spacing.sm },
  lateAlert: {
    flexDirection: 'row',
    gap: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  lateAlertIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lateAlertBody: { flex: 1, gap: Spacing.xs },
  cardGrid: {
    flexDirection: 'row',
    gap: Spacing.gutterMobile,
  },
  cardFlex: { flex: 1 },
  detailCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
    width: '100%',
  },
  detailCardLabel: { letterSpacing: 1 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  categoryIconCircle: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  originalDueRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  originalDuePart: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  divider: { width: 1, height: 16 },
  rescheduledNote: {},
  actionBar: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.marginMobile,
    borderTopWidth: 1,
  },
  actionButton: { flex: 1 },
  deleteIconCircle: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  discardActions: { gap: Spacing.sm, marginTop: Spacing.lg },
});
