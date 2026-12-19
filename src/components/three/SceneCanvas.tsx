import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useTheme } from '../../hooks/useTheme';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import type { ScrollTelemetryState } from '../../hooks/useScrollProgress';
import { detectRenderCapabilities } from '../../three/capabilities';
import { SceneEngine } from '../../three/SceneEngine';
import { SceneFallbackSVG } from './SceneFallbackSVG';

export type SceneViewportStatus = 'initializing' | 'ready' | 'fallback' | 'context-lost';

interface SceneCanvasProps {
  telemetryRef: MutableRefObject<ScrollTelemetryState>;
  orbitInteractive: boolean;
  onStatusChange?: (status: SceneViewportStatus) => void;
}

/**
 * Mounts the persistent fixed full-viewport Three.js canvas, handles pointer-drag
 * orbit impulses when interactive mode is toggled, and degrades gracefully if WebGL fails.
 */
export function SceneCanvas({
  telemetryRef,
  orbitInteractive,
  onStatusChange,
}: SceneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SceneEngine | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(
    null,
  );

  const { theme } = useTheme();
  const { motionMode } = useMotionPreference();
  const [status, setStatus] = useState<SceneViewportStatus>(() =>
    detectRenderCapabilities().webglSupported ? 'initializing' : 'fallback',
  );

  const updateStatus = useCallback(
    (next: SceneViewportStatus) => {
      setStatus(next);
      onStatusChange?.(next);
    },
    [onStatusChange],
  );

  useEffect(() => {
    if (status === 'fallback') {
      onStatusChange?.('fallback');
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: SceneEngine | null = null;
    try {
      engine = new SceneEngine({
        canvas,
        telemetryRef,
        initialTheme: theme,
        initialMotionMode: motionMode,
        onReady: () => updateStatus('ready'),
        onContextLost: () => updateStatus('context-lost'),
        onContextRestored: () => updateStatus('ready'),
      });
      engineRef.current = engine;
    } catch {
      queueMicrotask(() => updateStatus('fallback'));
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
    };
    // Mount once and synchronize theme/motion via dedicated effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    engineRef.current?.setMotionMode(motionMode);
  }, [motionMode]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!orbitInteractive) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      x: event.clientX,
      y: event.clientY,
      yaw: telemetryRef.current.dragYaw,
      pitch: telemetryRef.current.dragPitch,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!orbitInteractive || !dragOriginRef.current) return;
    const dx = event.clientX - dragOriginRef.current.x;
    const dy = event.clientY - dragOriginRef.current.y;
    telemetryRef.current.dragYaw = dragOriginRef.current.yaw + dx * 0.008;
    telemetryRef.current.dragPitch = Math.max(
      -1.2,
      Math.min(1.2, dragOriginRef.current.pitch + dy * 0.006),
    );
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragOriginRef.current) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
    dragOriginRef.current = null;
  };

  if (status === 'fallback') {
    return <SceneFallbackSVG reason="no-webgl" />;
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="bg-engineering-grid pointer-events-none absolute inset-0 opacity-75" />
      <canvas
        ref={canvasRef}
        data-testid="portfolio-3d-canvas"
        data-scene-status={status}
        data-cursor={orbitInteractive ? 'drag' : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`block h-full w-full transition-opacity duration-500 ${status === 'ready' ? 'opacity-45 md:opacity-75 lg:opacity-100' : 'opacity-0'
          } ${orbitInteractive ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'}`}
      />
      {status === 'context-lost' && <SceneFallbackSVG reason="context-lost" />}
    </div>
  );
}
