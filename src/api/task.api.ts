import { api, type QueryParams } from '@/api/client';
import type {
  CompleteTaskResponse,
  CreateTaskRequest,
  ListTasksParams,
  Paginated,
  RescheduleTaskRequest,
  Task,
  TaskDetail,
  UpdateTaskRequest,
} from '@/types/api';

export const taskApi = {
  list: (params?: ListTasksParams) =>
    api.get<Paginated<Task>>('/tasks', { params: params as QueryParams }),

  get: (id: string) => api.get<TaskDetail>(`/tasks/${id}`),

  create: (body: CreateTaskRequest) => api.post<Task>('/tasks', body),

  update: (id: string, body: UpdateTaskRequest) => api.patch<Task>(`/tasks/${id}`, body),

  remove: (id: string) => api.delete<void>(`/tasks/${id}`),

  complete: (id: string) => api.post<CompleteTaskResponse>(`/tasks/${id}/complete`),

  reopen: (id: string) => api.post<Task>(`/tasks/${id}/reopen`),

  reschedule: (id: string, body: RescheduleTaskRequest) =>
    api.post<Task>(`/tasks/${id}/reschedule`, body),
};
