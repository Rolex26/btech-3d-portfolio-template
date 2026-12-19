import { createContext, useContext } from 'react';
import type { MotionMode } from '../types/portfolio';

export interface MotionPreferenceContextValue {
  motionMode: MotionMode;
  osReducedMotion: boolean;
  isReduced: boolean;
  isEco: boolean;
  setMotionMode: (mode: MotionMode) => void;
  cycleMotionMode: () => void;
}

export const MotionContext = createContext<MotionPreferenceContextValue | null>(null);

export function useMotionPreference(): MotionPreferenceContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error('useMotionPreference must be used within a MotionPreferenceProvider');
  }
  return ctx;
}
