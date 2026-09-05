import { useQuery } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

import { dashboardApi } from '@/api/dashboard.api';
import { getDeviceTimeZone } from '@/utils/date';

/** One call behind the whole Dashboard (API_CONTRACT.md §5) — refetch on focus and pull-to-refresh. */
export function useDashboard() {
  const timeZone = getDeviceTimeZone();

  const query = useQuery({
    queryKey: ['dashboard', timeZone],
    queryFn: () => dashboardApi.summary(),
  });

  // useQuery returns a new `query` object every render, so closing over it directly would
  // make this callback's identity change every render too — and since useFocusEffect
  // re-fires its effect whenever the callback identity changes (not just on real focus
  // transitions), that turns into an infinite refetch loop that never lets the
  // RefreshControl spinner settle. Route through a ref so the callback stays stable.
  const refetchRef = useRef(query.refetch);
  refetchRef.current = query.refetch;

  const isInitialFocus = useRef(true);

  useFocusEffect(
    useCallback(() => {
      // Skip the focus that fires right after mount — useQuery already fetches then, so
      // refetching here too flips isRefetching true and pops the pull-to-refresh spinner
      // at the top on first load.
      if (isInitialFocus.current) {
        isInitialFocus.current = false;
        return;
      }
      refetchRef.current();
    }, []),
  );

  return query;
}
