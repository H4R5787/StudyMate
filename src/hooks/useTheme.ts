import { useMemo } from 'react';
import { Colors } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';

export function useTheme() {
  const { isDark } = useStudy();
  const colors = useMemo(() => (isDark ? Colors.dark : Colors.light), [isDark]);
  return { isDark, colors };
}
