import { useEffect, useRef, useState } from 'react';
import { useMotionPreference } from '../../hooks/useMotionPreference';

function queryFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(pointer: fine)').matches;
}

/**
 * Precision dual-ring magnetic reticle cursor for desktop fine pointers.
 * Updates strictly via GPU translate3d in RAF (zero React re-renders on mousemove)
 * and morphs contextually over [data-cursor] interactive surfaces.
 */
export function CustomCursor() {
  const { isReduced } = useMotionPreference();
  const [finePointer, setFinePointer] = useState<boolean>(queryFinePointer);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: fine)');
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isReduced || !finePointer) return;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringScale = 1;
    let targetScale = 1;
    let rafId = 0;

    const setCursorMode = (mode: string | null) => {
      if (!ringRef.current || !labelRef.current) return;
      if (mode === 'inspect') {
        targetScale = 2.15;
        labelRef.current.textContent = 'INSPECT';
        labelRef.current.style.opacity = '1';
      } else if (mode === 'action') {
        targetScale = 1.55;
        labelRef.current.textContent = '';
        labelRef.current.style.opacity = '0';
      } else if (mode === 'drag') {
        targetScale = 2.0;
        labelRef.current.textContent = 'DRAG 3D';
        labelRef.current.style.opacity = '1';
      } else {
        targetScale = 1;
        labelRef.current.textContent = '';
        labelRef.current.style.opacity = '0';
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;

      const el = (event.target as HTMLElement | null)?.closest?.('[data-cursor]');
      const mode = el?.getAttribute('data-cursor') ?? null;
      if (!mode && (event.target as HTMLElement | null)?.closest?.('a, button')) {
        setCursorMode('action');
      } else {
        setCursorMode(mode);
      }
    };

    const handleLeave = () => {
      targetX = -120;
      targetY = -120;
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      ringScale += (targetScale - ringScale) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(
          3,
        )})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [finePointer, isReduced]);

  if (!finePointer || isReduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] hidden lg:block">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-primary)]/60 bg-[color-mix(in_srgb,var(--accent-primary)_8%,transparent)] transition-colors duration-200"
        style={{ transform: 'translate3d(-100px, -100px, 0)', willChange: 'transform' }}
      >
        <span
          ref={labelRef}
          className="font-mono text-[6px] font-bold tracking-widest text-[var(--accent-primary)] opacity-0 transition-opacity duration-150"
        />
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]"
        style={{ transform: 'translate3d(-100px, -100px, 0)', willChange: 'transform' }}
      />
    </div>
  );
}

