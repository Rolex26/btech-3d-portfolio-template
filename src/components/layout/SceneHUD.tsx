import { Move3d, RotateCcw } from 'lucide-react';
import type { SectionId } from '../../types/portfolio';
import type { SceneViewportStatus } from '../three/SceneCanvas';

interface SceneHUDProps {
  activeSection: SectionId;
  sceneStatus: SceneViewportStatus;
  orbitInteractive: boolean;
  onToggleOrbit: () => void;
  onResetOrbit: () => void;
}

const SECTION_PHASE_LABELS: Record<SectionId, string> = {
  hero: '00 // LIQUID CORE & KNOT',
  about: '01 // NEURAL GEODESIC',
  projects: '02 // WAVE MATRIX',
  skills: '03 // DOUBLE HELIX',
  education: '04 // ASCENT VORTEX',
  contact: '05 // HARMONIC PORTAL',
};

/**
 * Unobtrusive corner telemetry readout indicating active scroll-driven 3D phase
 * and allowing users to toggle direct pointer-drag orbit inspection.
 */
export function SceneHUD({
  activeSection,
  sceneStatus,
  orbitInteractive,
  onToggleOrbit,
  onResetOrbit,
}: SceneHUDProps) {
  const isReady = sceneStatus === 'ready';
  const isFallback = sceneStatus === 'fallback' || sceneStatus === 'context-lost';

  return (
    <aside
      aria-label="3D Viewport Telemetry Controls"
      className="no-print fixed bottom-4 right-4 z-30 hidden items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-[11px] backdrop-blur-md sm:inline-flex"
    >
      <span
        className={`h-2 w-2 rounded-full ${isReady
          ? 'bg-[var(--accent-success)]'
          : isFallback
            ? 'bg-[var(--accent-secondary)]'
            : 'animate-pulse bg-[var(--accent-primary)]'
          }`}
      />
      <span className="font-mono text-[var(--text-secondary)]">
        {isFallback ? 'SVG BACKDROP' : isReady ? SECTION_PHASE_LABELS[activeSection] : 'INIT 3D...'}
      </span>

      {!isFallback && (
        <>
          <span className="h-3 w-px bg-[var(--border-subtle)]" />
          <button
            type="button"
            onClick={onToggleOrbit}
            aria-pressed={orbitInteractive}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-mono transition-colors ${orbitInteractive
              ? 'bg-[var(--accent-primary)] font-semibold text-slate-950'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-solid)] hover:text-[var(--text-primary)]'
              }`}
          >
            <Move3d className="h-3 w-3" />
            {orbitInteractive ? 'Dragging 3D' : 'Orbit 3D'}
          </button>

          {orbitInteractive && (
            <button
              type="button"
              onClick={onResetOrbit}
              aria-label="Reset 3D rotation"
              title="Reset 3D rotation"
              className="inline-flex cursor-pointer items-center rounded-md p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-solid)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </>
      )}
    </aside>
  );
}
