import { motion } from 'framer-motion';
import { RevealText } from './RevealText';
import { ScrambleText } from './ScrambleText';
import { useMotionPreference } from '../../hooks/useMotionPreference';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

/**
 * Consistent editorial header with cipher-decode eyebrow tag,
 * word-by-word kinetic baseline reveal, and an animated blueprint rule.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
}: SectionHeadingProps) {
  const { isReduced } = useMotionPreference();
  const isCenter = align === 'center';

  return (
    <div className={isCenter ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <div
        className={`mb-3 inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.16em] uppercase text-[var(--accent-primary)] ${
          isCenter ? 'justify-center' : ''
        }`}
      >
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]" />
        <ScrambleText text={eyebrow} />
      </div>

      <RevealText
        as="h2"
        splitWords
        delay={0.04}
        className="text-3xl font-bold leading-[1.14] text-[var(--text-primary)] sm:text-4xl lg:text-[2.65rem]"
      >
        {title}
      </RevealText>

      {subtitle && (
        <RevealText
          as="p"
          delay={0.14}
          className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
        >
          {subtitle}
        </RevealText>
      )}

      <motion.div
        aria-hidden="true"
        initial={isReduced ? false : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.72, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: isCenter ? 'center' : 'left' }}
        className={`mt-6 h-px w-28 bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-transparent ${
          isCenter ? 'mx-auto' : ''
        }`}
      />
    </div>
  );
}
