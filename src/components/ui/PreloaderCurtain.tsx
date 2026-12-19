import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { portfolioConfig } from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';

/**
 * Crisp ~650ms kinetic boot curtain that splits open smoothly once initial
 * frame readiness begins, respecting reduced-motion immediately.
 */
export function PreloaderCurtain({ ready }: { ready: boolean }) {
  const { isReduced } = useMotionPreference();
  const [progress, setProgress] = useState(0);
  const [dismissed, setDismissed] = useState(isReduced);

  useEffect(() => {
    if (isReduced || dismissed) return;

    let rafId = 0;
    let start = 0;
    const minDuration = 540;

    const tick = (now: number) => {
      if (!start) start = now;
      const elapsed = Math.max(0, now - start);
      const ratio = Math.min(1, Math.max(0, elapsed / minDuration));
      const eased = Math.round((1 - Math.pow(1 - ratio, 3)) * 100);
      setProgress(eased);

      if (ratio < 1 || !ready) {
        if (elapsed < 1200) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setProgress(100);
          window.setTimeout(() => setDismissed(true), 120);
        }
      } else {
        window.setTimeout(() => setDismissed(true), 100);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [dismissed, isReduced, ready]);

  if (isReduced) return null;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setDismissed(true)}
          className="pointer-events-none fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden"
        >
          <motion.div
            initial={{ y: '0%' }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.52, ease: [0.76, 0, 0.24, 1] }}
            className="flex-1 border-b border-[var(--border-strong)] bg-[var(--bg-canvas)]"
          />

          <motion.div
            exit={{ opacity: 0, scaleX: 1.15 }}
            transition={{ duration: 0.28 }}
            className="relative flex items-center justify-between bg-[var(--bg-canvas)] px-6 py-4 sm:px-12"
          >
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)] shadow-[0_0_12px_var(--accent-primary)]" />
              <span className="font-mono text-xs tracking-[0.22em] text-[var(--text-secondary)] uppercase">
                {portfolioConfig.student.initials} // SHADER PIPELINE INIT
              </span>
            </div>

            <span className="font-mono text-2xl font-bold tabular-nums text-[var(--accent-primary)] sm:text-3xl">
              {String(progress).padStart(2, '0')}%
            </span>

            <div
              className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-success)]"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </motion.div>

          <motion.div
            initial={{ y: '0%' }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.52, ease: [0.76, 0, 0.24, 1] }}
            className="flex-1 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
