import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { BookOpenCheck, Cpu, Layers } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import type { StatMetric } from '../../types/portfolio';
import { SectionHeading } from '../ui/SectionHeading';
import { TiltCard } from '../ui/TiltCard';
import { ParallaxLayer } from '../ui/ParallaxLayer';

function AnimatedStatCounter({ stat }: { stat: StatMetric }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const { isReduced } = useMotionPreference();
  const [animatedValue, setAnimatedValue] = useState<number>(0);

  useEffect(() => {
    if (!inView || isReduced) return;

    let rafId = 0;
    const duration = 900;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(stat.value * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setAnimatedValue(stat.value);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, isReduced, stat.value]);

  const displayValue = isReduced ? stat.value : animatedValue;
  const formatted =
    stat.decimals !== undefined
      ? displayValue.toFixed(stat.decimals)
      : Math.round(displayValue).toString();

  return (
    <div ref={ref} className="font-display text-3xl font-bold text-[var(--text-primary)]">
      {formatted}
      <span className="text-[var(--accent-primary)]">{stat.suffix}</span>
    </div>
  );
}

/**
 * Academic & Technical About section.
 * Desktop layout leaves left stage breathing room for the exploded 3D CAD assembly
 * while positioning narrative, interactive focus tabs, and coursework on the right.
 */
export function AboutSection() {
  const { about } = portfolioConfig;
  const { isReduced } = useMotionPreference();
  const [activeFocusId, setActiveFocusId] = useState(about.focusAreas[0].id);

  const activeFocus =
    about.focusAreas.find((f) => f.id === activeFocusId) ?? about.focusAreas[0];

  return (
    <section
      id="about"
      aria-label="About and Academic Background"
      className="relative z-10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left column: Framed stats leaving space for the exploded 3D CAD core */}
          <div className="space-y-4 lg:col-span-5 lg:pt-48">
            <ParallaxLayer offset={24}>
              <div className="grid grid-cols-2 gap-3.5">
                {about.stats.map((stat) => (
                  <TiltCard key={stat.id} className="p-4 sm:p-5" maxTiltDeg={5}>
                    <AnimatedStatCounter stat={stat} />
                    <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                      {stat.label}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
                      {stat.detail}
                    </p>
                  </TiltCard>
                ))}
              </div>
            </ParallaxLayer>
          </div>

          {/* Right column: Academic Narrative, Interactive Focus Tabs & Coursework */}
          <div className="space-y-8 lg:col-span-7">
            <SectionHeading eyebrow={about.eyebrow} title={about.title} subtitle={about.lead} />

            <div className="glass-panel space-y-4 rounded-2xl p-6 sm:p-8">
              {about.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
                >
                  {paragraph}
                </p>
              ))}

              {/* Interactive Focus Tabs */}
              <div className="pt-4">
                <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  Engineering Focus Pillars
                </div>

                <div
                  role="tablist"
                  aria-label="Engineering focus areas"
                  className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-1"
                >
                  {about.focusAreas.map((focus) => {
                    const selected = focus.id === activeFocus.id;
                    return (
                      <button
                        key={focus.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveFocusId(focus.id)}
                        className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                          selected
                            ? 'text-slate-950'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="aboutFocusTab"
                            transition={
                              isReduced
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 400, damping: 32 }
                            }
                            className="absolute inset-0 -z-0 rounded-lg bg-[var(--accent-primary)]"
                          />
                        )}
                        <span className="relative z-10">{focus.label}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFocus.id}
                    initial={isReduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-4"
                  >
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {activeFocus.summary}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {activeFocus.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm"
                        >
                          <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Core CS Coursework Grid */}
            <div className="glass-panel rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                  <BookOpenCheck className="h-4 w-4" />
                  Relevant B.Tech Core Coursework
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Sem I – IV
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {about.coreCoursework.map((course) => (
                  <div
                    key={course.code}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3.5 py-2.5 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] text-[var(--accent-primary)]">
                        {course.code}
                      </span>
                      <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
                        {course.name}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-md border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--accent-secondary)]">
                      {course.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
