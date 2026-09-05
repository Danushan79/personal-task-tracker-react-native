import { api, type QueryParams } from '@/api/client';
import type { DashboardSummary, DashboardSummaryParams } from '@/types/api';

export const dashboardApi = {
  summary: (params?: DashboardSummaryParams) =>
    api.get<DashboardSummary>('/dashboard/summary', { params: params as QueryParams }),
};
