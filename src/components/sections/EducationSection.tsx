import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, GraduationCap, MapPin } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { SectionHeading } from '../ui/SectionHeading';

/**
 * Scroll-linked vertical Academic Timeline.
 * Features a glowing scroll-driven progress spine + traveling telemetry orb and
 * 3D perspective entrance reveals with expandable semester modules.
 */
export function EducationSection() {
  const { educationSection } = portfolioConfig;
  const { isReduced } = useMotionPreference();
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [expandedId, setExpandedId] = useState<string>(
    educationSection.milestones[0]?.id ?? '',
  );

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });

  const beamScaleY = useTransform(scrollYProgress, [0, 1], [0.05, 1]);
  const orbTop = useTransform(scrollYProgress, [0, 1], ['2%', '96%']);

  return (
    <section
      id="education"
      aria-label="Academic Timeline"
      className="relative z-10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left 4/12 stage reserved on desktop for ascending 3D vortex */}
          <div className="hidden lg:col-span-4 lg:block lg:min-h-[420px]" />

          {/* Right 8/12: Vertical Timeline */}
          <div className="lg:col-span-8">
            <SectionHeading
              eyebrow={educationSection.eyebrow}
              title={educationSection.title}
              subtitle={educationSection.subtitle}
            />

            <div ref={timelineRef} className="relative mt-10 pl-7 sm:pl-10">
              {/* Background static track */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-2.5 top-2 w-[2px] rounded-full bg-[var(--border-subtle)] sm:left-3.5"
              />

              {/* Scroll-driven animated progress beam */}
              <motion.div
                aria-hidden="true"
                style={
                  isReduced
                    ? { scaleY: 1, transformOrigin: 'top' }
                    : { scaleY: beamScaleY, transformOrigin: 'top' }
                }
                className="absolute bottom-2 left-2.5 top-2 w-[2px] rounded-full bg-gradient-to-b from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-success)] sm:left-3.5"
              />

              {/* Traveling Glowing Telemetry Orb */}
              {!isReduced && (
                <motion.div
                  aria-hidden="true"
                  style={{ top: orbTop }}
                  className="pointer-events-none absolute left-[6px] h-3 w-3 -translate-y-1/2 rounded-full bg-[var(--accent-primary)] shadow-[0_0_16px_3px_var(--accent-primary)] sm:left-[10px]"
                />
              )}

              <div className="space-y-6">
                {educationSection.milestones.map((milestone, index) => {
                  const isExpanded = expandedId === milestone.id;

                  return (
                    <motion.article
                      key={milestone.id}
                      initial={
                        isReduced
                          ? false
                          : { opacity: 0, x: 24, rotateY: -6 }
                      }
                      whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.56,
                        delay: isReduced ? 0 : index * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative"
                    >
                      {/* Timeline Node Marker */}
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[25px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 sm:-left-[33px] ${
                          milestone.isCurrent
                            ? 'border-[var(--accent-primary)] bg-[var(--bg-canvas)] shadow-[0_0_12px_var(--accent-primary)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            milestone.isCurrent
                              ? 'bg-[var(--accent-primary)]'
                              : 'bg-[var(--accent-secondary)]'
                          }`}
                        />
                      </span>

                      <div
                        className={`glass-panel rounded-2xl p-5 transition-colors sm:p-6 ${
                          milestone.isCurrent
                            ? 'border-[var(--border-strong)]'
                            : 'hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-[var(--accent-primary)]">
                            <GraduationCap className="h-3 w-3" />
                            {milestone.badge}
                          </span>
                          <span className="font-mono text-xs text-[var(--text-muted)]">
                            {milestone.period}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                          {milestone.title}
                        </h3>

                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
                          <span>{milestone.institution}</span>
                          <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                            <MapPin className="h-3 w-3" />
                            {milestone.location}
                          </span>
                          <span className="font-mono font-semibold text-[var(--accent-secondary)]">
                            {milestone.scoreLabel}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {milestone.description}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId((prev) => (prev === milestone.id ? '' : milestone.id))
                          }
                          aria-expanded={isExpanded}
                          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs font-medium text-[var(--accent-primary)] transition-colors hover:underline"
                        >
                          <span>
                            {isExpanded
                              ? 'Hide coursework & highlights'
                              : 'Inspect coursework & highlights'}
                          </span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isExpanded && (
                          <div className="mt-4 space-y-4 border-t border-[var(--border-subtle)] pt-4">
                            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                              {milestone.highlights.map((item) => (
                                <li key={item} className="flex items-start gap-2">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-secondary)]" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="flex flex-wrap gap-1.5">
                              {milestone.coursework.map((course) => (
                                <span
                                  key={course}
                                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                                >
                                  {course}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
