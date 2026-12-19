import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useMotionPreference } from '../../hooks/useMotionPreference';

const CIPHER_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+<>';

interface ScrambleTextProps {
  text: string;
  className?: string;
  immediate?: boolean;
  delayMs?: number;
  durationMs?: number;
}

/**
 * Wall-clock deterministic cipher-decode animation for monospace eyebrows and tags.
 * Resolves reliably within durationMs regardless of device refresh rate.
 */
export function ScrambleText({
  text,
  className = '',
  immediate = false,
  delayMs = 0,
  durationMs = 520,
}: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const { isReduced } = useMotionPreference();
  const [rendered, setRendered] = useState(text);

  const startScramble = useCallback(() => {
    if (isReduced) return undefined;

    let rafId = 0;
    let startTime = 0;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const progress = Math.min(1, (now - startTime) / durationMs);
      const lockedCount = Math.floor(progress * text.length);
      let next = '';

      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (ch === ' ' || ch === '·' || ch === '/') {
          next += ch;
        } else if (i < lockedCount) {
          next += ch;
        } else {
          const randIdx = Math.floor(Math.random() * CIPHER_GLYPHS.length);
          next += CIPHER_GLYPHS[randIdx];
        }
      }

      setRendered(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setRendered(text);
      }
    };

    const timer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
    };
  }, [delayMs, durationMs, isReduced, text]);

  useEffect(() => {
    if (isReduced || (!immediate && !inView)) return;
    return startScramble();
  }, [immediate, inView, isReduced, startScramble]);

  return (
    <span
      ref={ref}
      onMouseEnter={() => {
        if (!isReduced) startScramble();
      }}
      className={className}
      aria-label={text}
    >
      {isReduced ? text : rendered}
    </span>
  );
}
