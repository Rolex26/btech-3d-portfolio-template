export interface RenderCapabilities {
  webglSupported: boolean;
  isLowPowerOrMobile: boolean;
  recommendedDpr: number;
  particleCount: number;
}

/**
 * Checks whether the current browser context can create a WebGL rendering context
 * without throwing, and derives conservative GPU budgets for mobile/low-power devices.
 */
export function detectRenderCapabilities(): RenderCapabilities {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      webglSupported: false,
      isLowPowerOrMobile: true,
      recommendedDpr: 1,
      particleCount: 60,
    };
  }

  let webglSupported: boolean;
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      testCanvas.getContext('webgl') ||
      testCanvas.getContext('experimental-webgl');
    webglSupported = Boolean(gl);
    if (gl && 'getExtension' in gl) {
      const loseContext = gl.getExtension('WEBGL_lose_context');
      loseContext?.loseContext();
    }
  } catch {
    webglSupported = false;
  }

  const isCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const isSmallScreen = window.innerWidth < 768;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8;
  const isLowPowerOrMobile = isCoarsePointer || isSmallScreen || cores <= 4;

  const deviceDpr = window.devicePixelRatio || 1;
  const recommendedDpr = isLowPowerOrMobile
    ? Math.min(deviceDpr, 1.35)
    : Math.min(deviceDpr, 1.75);

  return {
    webglSupported,
    isLowPowerOrMobile,
    recommendedDpr,
    particleCount: isLowPowerOrMobile ? 72 : 160,
  };
}
