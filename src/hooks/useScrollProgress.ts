import { useEffect, useRef, type MutableRefObject } from 'react';
import type { SectionId } from '../types/portfolio';

export const SECTION_ORDER: SectionId[] = [
  'hero',
  'about',
  'projects',
  'skills',
  'education',
  'contact',
];

export type SectionAnchors = Record<SectionId, number>;

export interface ScrollTelemetryState {
  /** Global normalized scroll progress 0..1 */
  progress: number;
  /** Instantaneous normalized scroll velocity (clamped -1..1) */
  velocity: number;
  /** Normalized scroll centers for each DOM section */
  anchors: SectionAnchors;
  /** Active section detected from scroll position */
  currentSection: SectionId;
  /** Normalized cursor coordinates -1..1 */
  pointerX: number;
  pointerY: number;
  /** Interactive drag rotation impulse */
  dragYaw: number;
  dragPitch: number;
  /** Optional accent color override (e.g. hovered project card) */
  accentOverrideHex: string | null;
  /** Optional pulse boost when switching skill category or clicking CTA */
  impulseBoost: number;
}

const DEFAULT_ANCHORS: SectionAnchors = {
  hero: 0.0,
  about: 0.2,
  projects: 0.42,
  skills: 0.64,
  education: 0.82,
  contact: 0.96,
};

/**
 * Maintains scroll, section-anchor, and pointer telemetry inside a mutable ref
 * so Three.js animation frames can sample 60fps values with zero React re-renders.
 */
export function useScrollTelemetry(): MutableRefObject<ScrollTelemetryState> {
  const telemetryRef = useRef<ScrollTelemetryState>({
    progress: 0,
    velocity: 0,
    anchors: { ...DEFAULT_ANCHORS },
    currentSection: 'hero',
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    accentOverrideHex: null,
    impulseBoost: 0,
  });

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let rafVelocityDecay = 0;

    const measureSectionAnchors = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const nextAnchors = { ...DEFAULT_ANCHORS };
      const viewportH = window.innerHeight || 1;

      for (const id of SECTION_ORDER) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const absoluteTop = rect.top + window.scrollY;
        if (id === 'hero') {
          nextAnchors.hero = 0;
        } else if (id === 'contact') {
          nextAnchors.contact = Math.min(
            1,
            Math.max(0.75, (absoluteTop - viewportH * 0.25) / maxScroll),
          );
        } else {
          const targetScroll = absoluteTop - viewportH * 0.16;
          nextAnchors[id] = Math.min(1, Math.max(0, targetScroll / maxScroll));
        }
      }

      // Enforce strictly monotonic anchor ordering
      for (let i = 1; i < SECTION_ORDER.length; i += 1) {
        const prevKey = SECTION_ORDER[i - 1];
        const currKey = SECTION_ORDER[i];
        if (nextAnchors[currKey] <= nextAnchors[prevKey] + 0.04) {
          nextAnchors[currKey] = Math.min(1, nextAnchors[prevKey] + 0.06);
        }
      }

      telemetryRef.current.anchors = nextAnchors;
    };

    const updateScroll = () => {
      const now = performance.now();
      const dt = Math.max(8, now - lastTime);
      const currentY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(1, Math.max(0, currentY / maxScroll));
      const deltaY = currentY - lastScrollY;
      const rawVelocity = Math.max(-1, Math.min(1, (deltaY / dt) * 0.35));

      telemetryRef.current.progress = progress;
      telemetryRef.current.velocity = rawVelocity;

      // Determine active section by nearest anchor <= progress + small lookahead
      const anchors = telemetryRef.current.anchors;
      let active: SectionId = 'hero';
      for (const id of SECTION_ORDER) {
        if (progress + 0.06 >= anchors[id]) {
          active = id;
        }
      }
      telemetryRef.current.currentSection = active;

      lastScrollY = currentY;
      lastTime = now;

      // Also update CSS custom property directly for any CSS scroll progress elements
      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      telemetryRef.current.pointerX = nx;
      telemetryRef.current.pointerY = ny;
    };

    // Decay velocity gently when scrolling stops
    const decayVelocity = () => {
      telemetryRef.current.velocity *= 0.9;
      telemetryRef.current.impulseBoost *= 0.92;
      if (
        Math.abs(telemetryRef.current.velocity) > 0.002 ||
        telemetryRef.current.impulseBoost > 0.002
      ) {
        rafVelocityDecay = window.requestAnimationFrame(decayVelocity);
      } else {
        telemetryRef.current.velocity = 0;
        telemetryRef.current.impulseBoost = 0;
        rafVelocityDecay = 0;
      }
    };

    const onScroll = () => {
      updateScroll();
      if (!rafVelocityDecay) {
        rafVelocityDecay = window.requestAnimationFrame(decayVelocity);
      }
    };

    measureSectionAnchors();
    updateScroll();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureSectionAnchors();
            updateScroll();
          })
        : null;

    resizeObserver?.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureSectionAnchors, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureSectionAnchors);
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafVelocityDecay) {
        window.cancelAnimationFrame(rafVelocityDecay);
      }
    };
  }, []);

  return telemetryRef;
}
