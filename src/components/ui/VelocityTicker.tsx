import { useEffect, useRef } from 'react';
import { useMotionPreference } from '../../hooks/useMotionPreference';

const TICKER_ITEMS = [
  'TYPESCRIPT',
  'GLSL SHADERS',
  'THREE.JS / WEBGL',
  'C++ SYSTEMS',
  'REACT 19',
  'GSAP SCROLLTRIGGER',
  'RISC-V PIPELINES',
  'ESP32 TELEMETRY',
  'CRDT SYNC',
  'PLAYWRIGHT E2E',
];

/**
 * Velocity-reactive engineering stack marquee.
 * Accelerates and tilts smoothly in response to live page scroll speed via GPU translate3d.
 */
export function VelocityTicker() {
  const { isReduced } = useMotionPreference();
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isReduced) return;

    let offset = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let rafId = 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      scrollVelocity = Math.max(-18, Math.min(18, delta * 0.42));
      lastScrollY = currentY;
    };

    const tick = () => {
      scrollVelocity *= 0.92;
      const baseSpeed = 0.65;
      offset -= baseSpeed + scrollVelocity;

      if (trackRef.current) {
        const halfWidth = trackRef.current.scrollWidth / 2 || 1000;
        if (offset <= -halfWidth) offset += halfWidth;
        if (offset > 0) offset -= halfWidth;

        const skew = Math.max(-6, Math.min(6, scrollVelocity * 0.35));
        trackRef.current.style.transform = `translate3d(${offset.toFixed(
          2,
        )}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [isReduced]);

  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      aria-hidden="true"
      className="relative z-10 overflow-hidden border-y border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_72%,transparent)] py-3.5 backdrop-blur-sm"
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-8 whitespace-nowrap"
        style={{ willChange: isReduced ? undefined : 'transform' }}
      >
        {items.map((label, index) => (
          <div key={`${label}-${index}`} className="flex items-center gap-8">
            <span className="font-mono text-xs font-medium tracking-[0.22em] text-[var(--text-secondary)]">
              {label}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent-primary)]/70" />
          </div>
        ))}
      </div>
    </div>
  );
}

