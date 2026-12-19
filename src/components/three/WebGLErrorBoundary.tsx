import { Component, type ErrorInfo, type ReactNode } from 'react';

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  onErrorCapture?: (error: Error) => void;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates WebGL / Three.js initialization or runtime failures so the
 * portfolio remains 100% functional with an architectural SVG backdrop.
 */
export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  public state: WebGLErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn('3D viewport fell back to static architectural backdrop:', error, info);
    this.props.onErrorCapture?.(error);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
