import { api, type QueryParams } from '@/api/client';
import type {
  Category,
  CreateCategoryRequest,
  DeleteCategoryParams,
  ListCategoriesParams,
  Paginated,
  UpdateCategoryRequest,
} from '@/types/api';

export const categoryApi = {
  list: (params?: ListCategoriesParams) =>
    api.get<Paginated<Category>>('/categories', { params: params as QueryParams }),

  get: (id: string) => api.get<Category>(`/categories/${id}`),

  create: (body: CreateCategoryRequest) => api.post<Category>('/categories', body),

  update: (id: string, body: UpdateCategoryRequest) => api.patch<Category>(`/categories/${id}`, body),

  remove: (id: string, params?: DeleteCategoryParams) =>
    api.delete<void>(`/categories/${id}`, { params: params as QueryParams }),
};
