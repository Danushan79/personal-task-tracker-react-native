import { Colors } from '@/constants/theme';
import { useThemePreference } from '@/hooks/use-theme-preference';

export function useTheme() {
  const { resolvedScheme } = useThemePreference();

  return Colors[resolvedScheme];
}
