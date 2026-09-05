import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskForm } from '@/components/task/task-form';
import { ThemedView } from '@/components/themed-view';
import { Skeleton } from '@/components/ui/skeleton';
import { Spacing } from '@/constants/theme';
import { useTask, useUpdateTask } from '@/hooks/use-tasks';
import type { UpdateTaskRequest } from '@/types/api';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskQuery = useTask(id);
  const updateTask = useUpdateTask(id);

  function handleSubmit(body: UpdateTaskRequest) {
    updateTask.mutate(body, { onSuccess: () => router.back() });
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        {taskQuery.data ? (
          <TaskForm
            mode="edit"
            initialTask={taskQuery.data}
            submitting={updateTask.isPending}
            submitError={updateTask.error}
            onSubmit={handleSubmit}
          />
        ) : (
          <View style={styles.loading}>
            <Skeleton height={48} radius={16} />
            <Skeleton height={120} radius={16} />
          </View>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: {
    padding: Spacing.marginMobile,
    gap: Spacing.md,
  },
});
