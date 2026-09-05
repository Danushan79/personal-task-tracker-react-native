import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

// TanStack Query's window-focus refetch has no browser `visibilitychange` event to hook
// on native — wire it to app foreground/background instead (the library's own RN guide).
function onAppStateChange(status: AppStateStatus) {
  focusManager.setFocused(status === 'active');
}

// Same guide, for online/offline: without this, a query that failed while offline won't
// retry on its own once the connection comes back (NFR-10).
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(state.isConnected != null && state.isConnected && Boolean(state.isInternetReachable));
  });
});

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());

  useEffect(() => {
    const subscription = AppState.addEventListener('change', onAppStateChange);
    return () => subscription.remove();
  }, []);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
