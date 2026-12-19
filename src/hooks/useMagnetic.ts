import {
  useCallback,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { useMotionPreference } from './useMotionPreference';

interface UseMagneticOptions {
  strength?: number;
}

/**
 * Provides subtle GPU-composited magnetic cursor pull for buttons and interactive controls.
 * Accepts an explicit target ref so component ref ownership remains clean for React Compiler.
 */
export function useMagneticHandlers<T extends HTMLElement>(
  targetRef: RefObject<T | null>,
  { strength = 0.24 }: UseMagneticOptions = {},
) {
  const { isReduced } = useMotionPreference();

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<T>) => {
      if (isReduced || event.pointerType === 'touch' || !targetRef.current) return;
      const rect = targetRef.current.getBoundingClientRect();
      const offsetX = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const offsetY = (event.clientY - (rect.top + rect.height / 2)) * strength;
      targetRef.current.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`;
    },
    [isReduced, strength, targetRef],
  );

  const onPointerLeave = useCallback(() => {
    if (!targetRef.current) return;
    targetRef.current.style.transform = 'translate3d(0px, 0px, 0)';
  }, [targetRef]);

  const style: CSSProperties = {
    transition: isReduced ? undefined : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
    willChange: isReduced ? undefined : 'transform',
  };

  return {
    style,
    onPointerMove,
    onPointerLeave,
  };
}
