import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

import { taskApi } from '@/api/task.api';
import type { CreateTaskRequest, DashboardSummary, ListTasksParams, Paginated, Task, UpdateTaskRequest } from '@/types/api';

export function useTask(id: string) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => taskApi.get(id),
  });
}

function invalidateTaskLists(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  queryClient.invalidateQueries({ queryKey: ['tasks'] });
  queryClient.invalidateQueries({ queryKey: ['categories'] });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateTaskRequest) => taskApi.create(body),
    onSuccess: () => invalidateTaskLists(queryClient),
  });
}

export function useUpdateTask(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: UpdateTaskRequest) => taskApi.update(id, body),
    onSuccess: () => {
      invalidateTaskLists(queryClient);
      queryClient.invalidateQueries({ queryKey: ['task', id] });
    },
  });
}

const PAGE_SIZE = 20;

export function useTaskList(params: Omit<ListTasksParams, 'page' | 'limit'>) {
  return useInfiniteQuery({
    queryKey: ['tasks', params],
    queryFn: ({ pageParam }) => taskApi.list({ ...params, page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });
}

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

  queryClient.setQueriesData<InfiniteData<Paginated<Task>>>({ queryKey: ['tasks'] }, (old) => {
    if (!old) return old;
    return {
      ...old,
      pages: old.pages.map((page) => ({
        ...page,
        items: page.items.map((task) => (task.id === id ? { ...task, ...patch } : task)),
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
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previous = [
        ...queryClient.getQueriesData<DashboardSummary>({ queryKey: ['dashboard'] }),
        ...queryClient.getQueriesData<InfiniteData<Paginated<Task>>>({ queryKey: ['tasks'] }),
      ];
      patchTaskInDashboardCaches(queryClient, id, {
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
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
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previous = [
        ...queryClient.getQueriesData<DashboardSummary>({ queryKey: ['dashboard'] }),
        ...queryClient.getQueriesData<InfiniteData<Paginated<Task>>>({ queryKey: ['tasks'] }),
      ];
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
