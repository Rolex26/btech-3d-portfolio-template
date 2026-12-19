import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, Compass, Terminal } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import type { SectionId } from '../../types/portfolio';
import { MagneticButton } from '../ui/MagneticButton';
import { RevealText } from '../ui/RevealText';
import { ScrambleText } from '../ui/ScrambleText';

interface HeroSectionProps {
  onNavigate: (sectionId: SectionId) => void;
}

/**
 * Above-the-fold Hero section featuring staggered word-split choreography,
 * scramble-decoded technical telemetry, and scroll-scrubbed depth exit parallax.
 */
export function HeroSection({ onNavigate }: HeroSectionProps) {
  const { hero, student } = portfolioConfig;
  const { isReduced } = useMotionPreference();
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.82], [1, 0.25]);

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Introduction"
      className="relative z-10 flex min-h-screen items-center pt-20 pb-16 sm:pt-24 sm:pb-20"
    >
      {/* Subtle readability gradient scrim behind left text column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[color-mix(in_srgb,var(--bg-canvas)_84%,transparent)] via-[color-mix(in_srgb,var(--bg-canvas)_46%,transparent)] to-transparent lg:w-3/4"
      />

      <motion.div
        style={
          isReduced
            ? undefined
            : { y: contentY, scale: contentScale, opacity: contentOpacity }
        }
        className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8"
      >
        <div className="lg:col-span-7">
          {/* Availability Pulse Pill */}
          <motion.div
            initial={isReduced ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3.5 py-1.5 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              {!isReduced && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-success)] opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-success)]" />
            </span>
            <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
              {student.availabilityBadge}
            </span>
          </motion.div>

          {/* Cipher-Decoded Monospace Engineering Eyebrow */}
          <p className="mb-3 font-mono text-xs font-medium tracking-[0.18em] text-[var(--accent-primary)] uppercase">
            <ScrambleText text={hero.eyebrow} immediate delayMs={120} durationMs={480} />
          </p>

          {/* Word-by-Word Kinetic Display Headline */}
          <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-[var(--text-primary)] sm:text-5xl md:text-6xl lg:text-[4rem]">
            {hero.headlineLines.map((line, index) => (
              <RevealText
                key={line}
                as="span"
                immediate
                splitWords
                delay={0.12 + index * 0.1}
                className={`block ${
                  index === hero.headlineLines.length - 1
                    ? 'bg-gradient-to-r from-[var(--accent-primary)] via-[var(--text-primary)] to-[var(--accent-secondary)] bg-clip-text text-transparent'
                    : ''
                }`}
              >
                {line}
              </RevealText>
            ))}
          </h1>

          {/* Subheadline */}
          <RevealText
            as="p"
            immediate
            delay={0.38}
            className="mt-6 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
          >
            {hero.subheadline}
          </RevealText>

          {/* Primary & Secondary Magnetic CTAs */}
          <motion.div
            initial={isReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              variant="primary"
              onClick={() => onNavigate('projects')}
              className="px-6 py-3.5"
            >
              {hero.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              onClick={() => onNavigate('about')}
              className="px-6 py-3.5"
            >
              <Compass className="h-4 w-4 text-[var(--accent-primary)]" />
              {hero.secondaryCta}
            </MagneticButton>
          </motion.div>

          {/* Quick Engineering Telemetry Strip */}
          <motion.div
            initial={isReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, delay: 0.54, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {hero.quickSpecs.map((spec) => (
              <div
                key={spec.label}
                className="glass-panel rounded-xl px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                  <Terminal className="h-3 w-3 text-[var(--accent-secondary)]" />
                  {spec.label}
                </div>
                <div className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                  {spec.value}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right visual breathing room reserved for the Shader Core & Orbital Knot */}
        <div className="hidden lg:col-span-5 lg:block lg:min-h-[420px]" />
      </motion.div>

      {/* Bottom Scroll Cue */}
      <button
        type="button"
        onClick={() => onNavigate('about')}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)] sm:flex"
      >
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase">Scroll</span>
        <motion.span
          animate={isReduced ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-4 w-4" />
        </motion.span>
      </button>
    </section>
  );
}
