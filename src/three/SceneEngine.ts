import * as THREE from 'three';
import type { MutableRefObject } from 'react';
import type { MotionMode, ThemeMode } from '../types/portfolio';
import type { ScrollTelemetryState } from '../hooks/useScrollProgress';
import { detectRenderCapabilities } from './capabilities';
import { getPaletteForTheme } from './materials';
import { CoreAssembly } from './CoreAssembly';
import { SectionChoreographer } from './SectionChoreographer';

export interface SceneEngineOptions {
  canvas: HTMLCanvasElement;
  telemetryRef: MutableRefObject<ScrollTelemetryState>;
  initialTheme: ThemeMode;
  initialMotionMode: MotionMode;
  onReady?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

/**
 * Self-contained 60fps WebGL Shader Engine driving the liquid-titanium core,
 * volumetric halo, kinetic ribbons, and single-draw-call morphing particle vortex.
 */
export class SceneEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly telemetryRef: MutableRefObject<ScrollTelemetryState>;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly assembly: CoreAssembly;
  private readonly choreographer = new SectionChoreographer();
  private readonly fog: THREE.FogExp2;

  private readonly scratchAccentColor = new THREE.Color();
  private readonly scratchSecondaryColor = new THREE.Color();
  private readonly scratchBgColor = new THREE.Color();
  private readonly scratchCoreColor = new THREE.Color();

  private theme: ThemeMode;
  private motionMode: MotionMode;
  private rafId = 0;
  private lastTimestamp = 0;
  private elapsed = 0;
  private isDisposed = false;
  private isPaused = false;
  private firstFrameRendered = false;
  private baseDpr: number;

  private readonly onReady?: () => void;
  private readonly onContextLostCallback?: () => void;
  private readonly onContextRestoredCallback?: () => void;

  constructor(options: SceneEngineOptions) {
    this.canvas = options.canvas;
    this.telemetryRef = options.telemetryRef;
    this.theme = options.initialTheme;
    this.motionMode = options.initialMotionMode;
    this.onReady = options.onReady;
    this.onContextLostCallback = options.onContextLost;
    this.onContextRestoredCallback = options.onContextRestored;

    const capabilities = detectRenderCapabilities();
    if (!capabilities.webglSupported) {
      throw new Error('WebGL is not supported in this browser environment.');
    }

    this.baseDpr = capabilities.recommendedDpr;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !capabilities.isLowPowerOrMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });

    const dpr = this.getEffectiveDpr();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    const palette = getPaletteForTheme(this.theme);
    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(palette.background.getHex(), palette.fogDensity);
    this.scene.fog = this.fog;

    const aspect = Math.max(0.5, window.innerWidth / Math.max(1, window.innerHeight));
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 100);
    this.camera.position.set(0, 0.12, 7.2);

    const particleBudget = capabilities.isLowPowerOrMobile ? 1400 : 3200;
    this.assembly = new CoreAssembly(particleBudget, this.theme, dpr);
    this.scene.add(this.assembly.root);

    this.bindLifecycleEvents();
    this.lastTimestamp = performance.now();
    this.startLoop();
  }

  private getEffectiveDpr(): number {
    if (this.motionMode === 'eco') {
      return Math.min(this.baseDpr, 1.25);
    }
    return this.baseDpr;
  }

  public setTheme(theme: ThemeMode): void {
    this.theme = theme;
    this.assembly.syncThemeBlending(theme);
    this.assembly.coreMaterial.uniforms.uIsDark.value = theme === 'dark' ? 1.0 : 0.0;
    this.assembly.haloMaterial.uniforms.uIntensity.value = theme === 'dark' ? 0.72 : 0.34;
    this.assembly.particleMaterial.uniforms.uOpacity.value = theme === 'dark' ? 0.92 : 0.72;
    for (const mat of this.assembly.ribbonMaterials) {
      mat.uniforms.uOpacity.value = theme === 'dark' ? 0.86 : 0.65;
    }
  }

  public setMotionMode(mode: MotionMode): void {
    this.motionMode = mode;
    const dpr = this.getEffectiveDpr();
    this.renderer.setPixelRatio(dpr);
    this.assembly.particleMaterial.uniforms.uPixelRatio.value = dpr;
    if (mode === 'reduced') {
      this.renderFrame(0.016);
    }
  }

  private bindLifecycleEvents(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);
  }

  private readonly handleResize = (): void => {
    if (this.isDisposed) return;
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    const dpr = this.getEffectiveDpr();
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.assembly.particleMaterial.uniforms.uPixelRatio.value = dpr;
  };

  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.isPaused = true;
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    } else {
      this.isPaused = false;
      this.lastTimestamp = performance.now();
      if (!this.rafId && !this.isDisposed) {
        this.startLoop();
      }
    }
  };

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault();
    this.isPaused = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.onContextLostCallback?.();
  };

  private readonly handleContextRestored = (): void => {
    this.isPaused = false;
    this.lastTimestamp = performance.now();
    this.onContextRestoredCallback?.();
    this.startLoop();
  };

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.isDisposed || this.isPaused) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      this.renderFrame(dt);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private renderFrame(dt: number): void {
    const reduced = this.motionMode === 'reduced';
    if (!reduced) {
      this.elapsed += dt * (this.motionMode === 'eco' ? 0.72 : 1.0);
    }

    const telemetry = this.telemetryRef.current;
    const palette = getPaletteForTheme(this.theme);
    const colorStep = Math.min(1, dt * 6);

    this.scratchBgColor.copy(palette.background);
    this.fog.color.lerp(this.scratchBgColor, colorStep);
    this.fog.density = THREE.MathUtils.lerp(this.fog.density, palette.fogDensity, colorStep);

    this.scratchCoreColor.copy(palette.coreShell);
    (this.assembly.coreMaterial.uniforms.uBaseColor.value as THREE.Color).lerp(
      this.scratchCoreColor,
      colorStep,
    );

    if (telemetry.accentOverrideHex) {
      this.scratchAccentColor.set(telemetry.accentOverrideHex);
    } else {
      this.scratchAccentColor.copy(palette.accentPrimary);
    }
    this.scratchSecondaryColor.copy(palette.accentSecondary);

    (this.assembly.coreMaterial.uniforms.uAccentPrimary.value as THREE.Color).lerp(
      this.scratchAccentColor,
      colorStep,
    );
    (this.assembly.coreMaterial.uniforms.uAccentSecondary.value as THREE.Color).lerp(
      this.scratchSecondaryColor,
      colorStep,
    );
    (this.assembly.haloMaterial.uniforms.uAccentPrimary.value as THREE.Color).lerp(
      this.scratchAccentColor,
      colorStep,
    );
    (this.assembly.haloMaterial.uniforms.uAccentSecondary.value as THREE.Color).lerp(
      this.scratchSecondaryColor,
      colorStep,
    );
    (this.assembly.particleMaterial.uniforms.uAccentPrimary.value as THREE.Color).lerp(
      this.scratchAccentColor,
      colorStep,
    );
    (this.assembly.particleMaterial.uniforms.uAccentSecondary.value as THREE.Color).lerp(
      this.scratchSecondaryColor,
      colorStep,
    );

    for (const mat of this.assembly.ribbonMaterials) {
      (mat.uniforms.uAccentPrimary.value as THREE.Color).lerp(
        this.scratchAccentColor,
        colorStep,
      );
      (mat.uniforms.uAccentSecondary.value as THREE.Color).lerp(
        this.scratchSecondaryColor,
        colorStep,
      );
    }

    this.choreographer.update(
      dt,
      this.elapsed,
      this.camera.aspect,
      window.innerWidth,
      telemetry,
      this.assembly,
      this.camera,
      reduced,
    );

    this.renderer.render(this.scene, this.camera);

    if (!this.firstFrameRendered) {
      this.firstFrameRendered = true;
      this.onReady?.();
    }
  }

  public dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.assembly.dispose();
    this.renderer.dispose();
  }
}
