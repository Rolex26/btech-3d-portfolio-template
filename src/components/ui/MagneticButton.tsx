import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { useMagneticHandlers } from '../../hooks/useMagnetic';

type Variant = 'primary' | 'secondary' | 'ghost';

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}

type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type LinkProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-[var(--accent-primary)] text-slate-950 font-semibold shadow-[0_8px_24px_-6px_color-mix(in_srgb,var(--accent-primary)_45%,transparent)] hover:brightness-110 active:scale-[0.98]',
  secondary:
    'glass-panel text-[var(--text-primary)] font-medium hover:border-[var(--border-strong)] active:scale-[0.98]',
  ghost:
    'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-primary)_6%,transparent)] active:scale-[0.98]',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm transition-all duration-200 cursor-pointer select-none disabled:cursor-not-allowed disabled:opacity-55';

function MagneticAnchor({ children, className, href, ...rest }: LinkProps) {
  const anchorRef = useRef<HTMLAnchorElement | null>(null);
  const { style, onPointerMove, onPointerLeave } = useMagneticHandlers(anchorRef, {
    strength: 0.24,
  });

  return (
    <a
      ref={anchorRef}
      href={href}
      style={style}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
}

function MagneticButtonElement({
  children,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const { style, onPointerMove, onPointerLeave } = useMagneticHandlers(buttonRef, {
    strength: 0.24,
  });

  return (
    <button
      ref={buttonRef}
      type={type}
      style={style}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={className}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * Magnetic button/anchor primitive combining cursor-pull physics with
 * consistent focus rings, press feedback, and accessible markup.
 */
export function MagneticButton(props: ButtonProps | LinkProps) {
  const { variant = 'primary', className = '' } = props;
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`;

  if ('href' in props && props.href !== undefined) {
    return <MagneticAnchor {...props} className={classes} />;
  }

  return <MagneticButtonElement {...(props as ButtonProps)} className={classes} />;
}
