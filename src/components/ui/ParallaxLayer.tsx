import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useMotionPreference } from '../../hooks/useMotionPreference';

interface ParallaxLayerProps {
  children: ReactNode;
  offset?: number;
  className?: string;
}

/**
 * Smooth GPU-composited scroll parallax wrapper.
 * Automatically disables vertical drift in reduced-motion mode to prevent disorientation.
 */
export function ParallaxLayer({
  children,
  offset = 36,
  className = '',
}: ParallaxLayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isReduced } = useMotionPreference();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={containerRef} className={className}>
      <motion.div style={isReduced ? undefined : { y }}>{children}</motion.div>
    </div>
  );
}
