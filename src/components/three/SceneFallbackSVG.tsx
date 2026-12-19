interface SceneFallbackSVGProps {
  reason?: 'no-webgl' | 'error' | 'context-lost';
}

/**
 * Clean architectural blueprint fallback rendered automatically if WebGL
 * is unavailable, disabled, or encounters a context loss event.
 */
export function SceneFallbackSVG({ reason }: SceneFallbackSVGProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="scene-fallback"
      data-fallback-reason={reason ?? 'no-webgl'}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="bg-engineering-grid absolute inset-0 opacity-75" />
      <svg
        viewBox="0 0 900 900"
        className="absolute right-[-12%] top-1/2 h-[640px] w-[640px] -translate-y-1/2 opacity-25 md:right-[4%] md:opacity-35"
        fill="none"
      >
        <defs>
          <radialGradient id="fallbackGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.35" />
            <stop offset="65%" stopColor="var(--accent-secondary)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="450" cy="450" r="380" fill="url(#fallbackGlow)" />
        <circle
          cx="450"
          cy="450"
          r="310"
          stroke="var(--accent-primary)"
          strokeWidth="1.25"
          strokeDasharray="10 10"
        />
        <circle
          cx="450"
          cy="450"
          r="235"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
        />
        <polygon
          points="450,185 679,317 679,583 450,715 221,583 221,317"
          stroke="var(--accent-primary)"
          strokeWidth="1.8"
        />
        <polygon
          points="450,275 601,362 601,538 450,625 299,538 299,362"
          stroke="var(--accent-secondary)"
          strokeWidth="1.5"
        />
        <line x1="450" y1="185" x2="450" y2="715" stroke="var(--border-subtle)" strokeWidth="1" />
        <line x1="221" y1="317" x2="679" y2="583" stroke="var(--border-subtle)" strokeWidth="1" />
        <line x1="679" y1="317" x2="221" y2="583" stroke="var(--border-subtle)" strokeWidth="1" />
      </svg>
    </div>
  );
}
