import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

/** Cached data still renders while offline (NFR-10) — this only drives the "Offline" pill. */
export function useIsOnline(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    return NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected !== false);
    });
  }, []);

  return isOnline;
}
