import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';
import { useMotionPreference } from '../../hooks/useMotionPreference';

interface RevealTextProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'h1' | 'h2' | 'h3' | 'p' | 'span';
  immediate?: boolean;
  splitWords?: boolean;
}

/**
 * Studio-grade kinetic reveal supporting baseline clip-masks, perspective settle,
 * and staggered word-by-word choreography. Observes visibility on the un-transformed
 * wrapper element so fast scrolls or anchor jumps never leave text hidden.
 */
export function RevealText({
  children,
  delay = 0,
  className = '',
  as = 'div',
  immediate = false,
  splitWords = false,
}: RevealTextProps) {
  const { isReduced } = useMotionPreference();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapperRef, { once: true, amount: 0.05 });
  const shouldReveal = immediate || inView;

  if (isReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  if (splitWords && typeof children === 'string') {
    const words = children.split(' ');
    const Container = as;
    return (
      <div ref={wrapperRef}>
        <Container className={className}>
          {words.map((word, idx) => (
            <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
              <motion.span
                className="inline-block"
                initial={{ opacity: 0, y: '105%', rotateX: 28 }}
                animate={
                  shouldReveal
                    ? { opacity: 1, y: '0%', rotateX: 0 }
                    : { opacity: 0, y: '105%', rotateX: 28 }
                }
                transition={{
                  duration: 0.62,
                  delay: delay + idx * 0.045,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {word}
                {idx < words.length - 1 ? '\u00A0' : ''}
              </motion.span>
            </span>
          ))}
        </Container>
      </div>
    );
  }

  const MotionTag = motion[as];

  return (
    <div ref={wrapperRef} className="overflow-hidden">
      <MotionTag
        className={className}
        initial={{ opacity: 0, y: 28, clipPath: 'inset(0 0 100% 0)' }}
        animate={
          shouldReveal
            ? { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }
            : { opacity: 0, y: 28, clipPath: 'inset(0 0 100% 0)' }
        }
        transition={{
          duration: 0.65,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {children}
      </MotionTag>
    </div>
  );
}
