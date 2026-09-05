import { useQuery } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { dashboardApi } from '@/api/dashboard.api';
import { getDeviceTimeZone } from '@/utils/date';

/** One call behind the whole Dashboard (API_CONTRACT.md §5) — refetch on focus and pull-to-refresh. */
export function useDashboard() {
  const timeZone = getDeviceTimeZone();

  const query = useQuery({
    queryKey: ['dashboard', timeZone],
    queryFn: () => dashboardApi.summary(),
  });

  useFocusEffect(
    // expo-router's own contract for this hook: wrap in useCallback to avoid re-running
    // the effect every render (see the hook's own doc comment) — not render-perf memoization.
    useCallback(() => {
      query.refetch();
    }, [query]),
  );

  return query;
}
