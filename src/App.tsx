import { Component, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { ThemeProvider } from './hooks/ThemeProvider';
import { MotionPreferenceProvider } from './hooks/MotionPreferenceProvider';
import { useMotionPreference } from './hooks/useMotionPreference';
import { useScrollTelemetry } from './hooks/useScrollProgress';
import { useActiveSection } from './hooks/useActiveSection';
import type { SectionId } from './types/portfolio';

import { WebGLErrorBoundary } from './components/three/WebGLErrorBoundary';
import { SceneCanvas, type SceneViewportStatus } from './components/three/SceneCanvas';
import { SceneFallbackSVG } from './components/three/SceneFallbackSVG';

import { Navbar } from './components/layout/Navbar';
import { SceneHUD } from './components/layout/SceneHUD';
import { Footer } from './components/layout/Footer';

import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { EducationSection } from './components/sections/EducationSection';
import { ContactSection } from './components/sections/ContactSection';

import { ResumeModal } from './components/ui/ResumeModal';
import { Toast, type ToastMessage } from './components/ui/Toast';
import { PreloaderCurtain } from './components/ui/PreloaderCurtain';
import { CustomCursor } from './components/ui/CustomCursor';
import { VelocityTicker } from './components/ui/VelocityTicker';

gsap.registerPlugin(ScrollTrigger);

function PortfolioWorkspace() {
  const { motionMode, isReduced } = useMotionPreference();
  const telemetryRef = useScrollTelemetry();
  const activeSection = useActiveSection();
  const lenisRef = useRef<Lenis | null>(null);
  const ambientGlowRef = useRef<HTMLDivElement | null>(null);

  const [sceneStatus, setSceneStatus] = useState<SceneViewportStatus>('initializing');
  const [orbitInteractive, setOrbitInteractive] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [skillFilter, setSkillFilter] = useState<{
    name: string;
    projectIds: string[];
  } | null>(null);

  const notify = useCallback((kind: 'success' | 'error', text: string) => {
    const id = Date.now();
    setToast({ id, kind, text });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3600);
  }, []);

  // Synchronize Lenis smooth scrolling + GSAP ScrollTrigger ambient depth layer
  useEffect(() => {
    if (isReduced) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleLenisScroll);

    const tickerFn = (timeSec: number) => {
      lenis.raf(timeSec * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const gsapCtx = gsap.context(() => {
      if (ambientGlowRef.current) {
        gsap.to(ambientGlowRef.current, {
          yPercent: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }
    });

    return () => {
      gsapCtx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isReduced, motionMode]);

  const navigateToSection = useCallback(
    (sectionId: SectionId) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      if (lenisRef.current && !isReduced) {
        lenisRef.current.scrollTo(target, { offset: -56, duration: 0.95 });
      } else {
        target.scrollIntoView({
          behavior: isReduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [isReduced],
  );

  const handleSelectSkillProjects = useCallback(
    (skillName: string, projectIds: string[]) => {
      setSkillFilter({ name: skillName, projectIds });
      telemetryRef.current.impulseBoost = 1;
      navigateToSection('projects');
    },
    [navigateToSection, telemetryRef],
  );

  const handleProjectAccentHover = useCallback(
    (accentHex: string | null) => {
      telemetryRef.current.accentOverrideHex = accentHex;
    },
    [telemetryRef],
  );

  const handleCategoryPulse = useCallback(() => {
    telemetryRef.current.impulseBoost = 1;
  }, [telemetryRef]);

  const handleResetOrbit = useCallback(() => {
    telemetryRef.current.dragYaw = 0;
    telemetryRef.current.dragPitch = 0;
    telemetryRef.current.impulseBoost = 0.7;
  }, [telemetryRef]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Ambient radial depth layer animated by GSAP ScrollTrigger */}
        <div
          ref={ambientGlowRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-60"
          style={{
            background:
              'radial-gradient(60% 45% at 75% 18%, color-mix(in srgb, var(--accent-primary) 13%, transparent), transparent 70%), radial-gradient(45% 40% at 15% 78%, color-mix(in srgb, var(--accent-secondary) 10%, transparent), transparent 70%)',
          }}
        />

        {/* Persistent Scroll-Driven 3D Scene with ErrorBoundary & Fallback */}
        <WebGLErrorBoundary fallback={<SceneFallbackSVG reason="error" />}>
          <SceneCanvas
            telemetryRef={telemetryRef}
            orbitInteractive={orbitInteractive}
            onStatusChange={setSceneStatus}
          />
        </WebGLErrorBoundary>

        <PreloaderCurtain ready={sceneStatus !== 'initializing'} />
        <CustomCursor />

        <Navbar
          activeSection={activeSection}
          onNavigate={navigateToSection}
          onOpenResume={() => setResumeOpen(true)}
        />

        <main id="main-content" className="relative z-10">
          <HeroSection onNavigate={navigateToSection} />
          <VelocityTicker />
          <AboutSection />
          <ProjectsSection
            highlightedSkillName={skillFilter?.name ?? null}
            highlightedProjectIds={skillFilter?.projectIds ?? null}
            onClearSkillFilter={() => setSkillFilter(null)}
            onProjectAccentHover={handleProjectAccentHover}
            onNotify={notify}
          />
          <SkillsSection
            onSelectSkillProjects={handleSelectSkillProjects}
            onCategoryPulse={handleCategoryPulse}
          />
          <EducationSection />
          <ContactSection onNotify={notify} />
        </main>

        <Footer onNavigate={navigateToSection} />

        <SceneHUD
          activeSection={activeSection}
          sceneStatus={sceneStatus}
          orbitInteractive={orbitInteractive}
          onToggleOrbit={() => setOrbitInteractive((prev) => !prev)}
          onResetOrbit={handleResetOrbit}
        />

        <ResumeModal
          open={resumeOpen}
          onClose={() => setResumeOpen(false)}
          onNotify={notify}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  public state = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio runtime error caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#070B12] p-6 text-center text-slate-100">
          <h1 className="font-display text-2xl font-bold text-cyan-400">
            Portfolio Viewport Recovery
          </h1>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            A component failed to render ({this.state.message || 'unknown error'}). Reload to
            restore the workspace.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 cursor-pointer rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <RootErrorBoundary>
      <ThemeProvider>
        <MotionPreferenceProvider>
          <PortfolioWorkspace />
        </MotionPreferenceProvider>
      </ThemeProvider>
    </RootErrorBoundary>
  );
}

export default App;
