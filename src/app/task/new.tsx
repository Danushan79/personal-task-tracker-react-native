import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskForm } from '@/components/task/task-form';
import { ThemedView } from '@/components/themed-view';
import { useCreateTask } from '@/hooks/use-tasks';
import type { CreateTaskRequest, UpdateTaskRequest } from '@/types/api';

export default function NewTaskScreen() {
  const createTask = useCreateTask();

  function handleSubmit(body: CreateTaskRequest | UpdateTaskRequest) {
    // TaskForm always sends the full body in create mode; `canSubmit` guarantees `title`.
    createTask.mutate(body as CreateTaskRequest, { onSuccess: () => router.back() });
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <TaskForm
          mode="create"
          submitting={createTask.isPending}
          submitError={createTask.error}
          onSubmit={handleSubmit}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
