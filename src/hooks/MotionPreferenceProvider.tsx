import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MotionMode } from '../types/portfolio';
import { MotionContext } from './useMotionPreference';

const MOTION_STORAGE_KEY = 'btech-portfolio-motion';

function queryOsReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resolveInitialMotionMode(): MotionMode {
  if (queryOsReducedMotion()) {
    return 'reduced';
  }
  try {
    const saved = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (saved === 'full' || saved === 'eco' || saved === 'reduced') {
      return saved;
    }
  } catch {
    // Ignore storage access failure
  }
  return 'full';
}

export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const [osReducedMotion, setOsReducedMotion] = useState<boolean>(queryOsReducedMotion);
  const [motionMode, setMotionModeState] = useState<MotionMode>(resolveInitialMotionMode);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setOsReducedMotion(event.matches);
      if (event.matches) {
        setMotionModeState('reduced');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const setMotionMode = useCallback((mode: MotionMode) => {
    setMotionModeState(mode);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, mode);
    } catch {
      // Ignore storage persistence errors
    }
  }, []);

  const cycleMotionMode = useCallback(() => {
    setMotionModeState((prev) => {
      const next: MotionMode =
        prev === 'full' ? 'eco' : prev === 'eco' ? 'reduced' : 'full';
      try {
        window.localStorage.setItem(MOTION_STORAGE_KEY, next);
      } catch {
        // Ignore storage persistence errors
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      motionMode,
      osReducedMotion,
      isReduced: motionMode === 'reduced',
      isEco: motionMode === 'eco',
      setMotionMode,
      cycleMotionMode,
    }),
    [motionMode, osReducedMotion, setMotionMode, cycleMotionMode],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}
