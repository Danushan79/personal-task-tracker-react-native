import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

import { taskApi } from '@/api/task.api';
import { cancelTaskNotification, syncTaskNotification } from '@/services/task-notifications';
import {
  hasNextOccurrence,
  type CreateTaskRequest,
  type DashboardSummary,
  type ListTasksParams,
  type Paginated,
  type Task,
  type UpdateTaskRequest,
} from '@/types/api';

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
    onSuccess: (task) => {
      invalidateTaskLists(queryClient);
      void syncTaskNotification(task);
    },
  });
}

export function useUpdateTask(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: UpdateTaskRequest) => taskApi.update(id, body),
    onSuccess: (task) => {
      invalidateTaskLists(queryClient);
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      void syncTaskNotification(task);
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
    onSuccess: (response) => {
      // Non-recurring -> bare task; recurring -> { task, nextOccurrence } (API_CONTRACT.md
      // complete). Either way the completed task's own reminder is cancelled; a recurring
      // completion also schedules the spawned occurrence's reminder.
      if (hasNextOccurrence(response)) {
        void cancelTaskNotification(response.task.id);
        void syncTaskNotification(response.nextOccurrence);
      } else {
        void cancelTaskNotification(response.id);
      }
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
    onSuccess: (task) => {
      // A reopened task may still have a future due date, so it may need its reminder back.
      void syncTaskNotification(task);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
