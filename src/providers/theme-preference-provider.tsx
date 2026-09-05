import { createContext, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { preferencesStorage } from '@/utils/storage';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedScheme = 'light' | 'dark';

export interface ThemePreferenceContextValue {
  preference: ThemePreference;
  resolvedScheme: ResolvedScheme;
  setPreference: (preference: ThemePreference) => void;
}

export const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const deviceScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    preferencesStorage.getThemePreference().then((stored) => {
      if (isThemePreference(stored)) {
        setPreferenceState(stored);
      }
    });
  }, []);

  function setPreference(next: ThemePreference) {
    setPreferenceState(next);
    preferencesStorage.setThemePreference(next).catch(() => {});
  }

  const resolvedScheme: ResolvedScheme =
    preference === 'system' ? (deviceScheme === 'dark' ? 'dark' : 'light') : preference;

  return (
    <ThemePreferenceContext value={{ preference, resolvedScheme, setPreference }}>
      {children}
    </ThemePreferenceContext>
  );
}
