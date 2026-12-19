import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { useMotionPreference } from '../../hooks/useMotionPreference';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  accentHex?: string;
  maxTiltDeg?: number;
  onHoverChange?: (hovering: boolean) => void;
}

/**
 * Interactive 3D perspective card tilt with cursor-tracking radial specular highlight.
 * Uses strictly GPU transforms; falls back cleanly on touch & reduced-motion devices.
 */
export function TiltCard({
  children,
  className = '',
  accentHex = '#22D3EE',
  maxTiltDeg = 6,
  onHoverChange,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { isReduced } = useMotionPreference();
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isReduced || event.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(1, rect.width);
    const py = (event.clientY - rect.top) / Math.max(1, rect.height);

    const rotateY = (px - 0.5) * (maxTiltDeg * 2);
    const rotateX = (0.5 - py) * (maxTiltDeg * 2);

    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
      2,
    )}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 0)`;

    setSpotlight({
      x: Math.round(px * 100),
      y: Math.round(py * 100),
      active: true,
    });
  };

  const handlePointerEnter = () => {
    onHoverChange?.(true);
  };

  const handlePointerLeave = () => {
    onHoverChange?.(false);
    if (cardRef.current) {
      cardRef.current.style.transform =
        'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    }
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transition: isReduced
          ? undefined
          : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
        willChange: isReduced ? undefined : 'transform',
      }}
      className={`glass-panel relative overflow-hidden rounded-2xl ${className}`}
    >
      {/* Dynamic cursor glare overlay */}
      {!isReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${spotlight.x}% ${spotlight.y}%, color-mix(in srgb, ${accentHex} 14%, transparent), transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
