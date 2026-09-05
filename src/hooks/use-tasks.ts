import { useMutation, useQueryClient } from '@tanstack/react-query';

import { taskApi } from '@/api/task.api';
import type { DashboardSummary, Task } from '@/types/api';

function patchTaskInDashboardCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  id: string,
  patch: Partial<Task>,
) {
  queryClient.setQueriesData<DashboardSummary>({ queryKey: ['dashboard'] }, (old) => {
    if (!old) return old;
    return {
      ...old,
      sections: old.sections.map((section) => ({
        ...section,
        items: section.items.map((task) => (task.id === id ? { ...task, ...patch } : task)),
      })),
    };
  });
}

// The row lingers ~2s after an optimistic completion so the user sees what happened
// (SCREEN_ANALYSIS.md §3, "Completion interaction") before the real list drops it.
const LINGER_MS = 2000;

/** Optimistic completion (NFR-7) — onMutate patches the cache, onError restores it, onSettled (delayed) invalidates. */
export function useCompleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskApi.complete(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ['dashboard'] });
      const previous = queryClient.getQueriesData<DashboardSummary>({ queryKey: ['dashboard'] });
      patchTaskInDashboardCaches(queryClient, id, { status: 'completed', completedAt: new Date().toISOString() });
      return { previous };
    },
    onError: (_error, _id, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        queryClient.invalidateQueries({ queryKey: ['tasks'] });
        queryClient.invalidateQueries({ queryKey: ['categories'] });
      }, LINGER_MS);
    },
  });
}

export function useReopenTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskApi.reopen(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ['dashboard'] });
      const previous = queryClient.getQueriesData<DashboardSummary>({ queryKey: ['dashboard'] });
      patchTaskInDashboardCaches(queryClient, id, { status: 'pending', completedAt: null });
      return { previous };
    },
    onError: (_error, _id, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
