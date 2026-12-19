import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileText,
  Gauge,
  Menu,
  Moon,
  PauseCircle,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { portfolioConfig } from '../../data/portfolio';
import { useTheme } from '../../hooks/useTheme';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import type { SectionId } from '../../types/portfolio';
import { MagneticButton } from '../ui/MagneticButton';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (sectionId: SectionId) => void;
  onOpenResume: () => void;
}

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

/**
 * Sticky glassmorphic navigation bar with scroll-spy spring indicator,
 * GPU-composited scroll progress beam, theme/motion toggles, and mobile drawer.
 */
export function Navbar({ activeSection, onNavigate, onOpenResume }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { motionMode, cycleMotionMode, isReduced } = useMotionPreference();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: SectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  const motionLabel =
    motionMode === 'full' ? '3D Full' : motionMode === 'eco' ? '3D Eco' : 'Reduced';

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <header className="no-print fixed inset-x-0 top-0 z-40 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_82%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Monogram */}
          <button
            type="button"
            onClick={() => handleLinkClick('hero')}
            className="group flex cursor-pointer items-center gap-2.5 text-left"
            aria-label="Scroll to top"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] font-mono text-xs font-bold text-[var(--accent-primary)] transition-transform duration-200 group-hover:scale-105">
              {portfolioConfig.student.initials}
            </span>
            <span className="hidden sm:block">
              <span className="block font-display text-sm font-bold leading-tight text-[var(--text-primary)]">
                {portfolioConfig.student.name}
              </span>
              <span className="block font-mono text-[11px] text-[var(--text-muted)]">
                B.Tech CSE · Year II
              </span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={
                        isReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 -z-10 rounded-lg border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--accent-primary)_12%,transparent)]"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleMotionMode}
              title={`Motion mode: ${motionLabel} (click to cycle)`}
              aria-label={`Motion mode: ${motionLabel}. Click to switch`}
              className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] lg:inline-flex"
            >
              {motionMode === 'full' && <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />}
              {motionMode === 'eco' && <Gauge className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />}
              {motionMode === 'reduced' && <PauseCircle className="h-3.5 w-3.5 text-[var(--text-muted)]" />}
              <span>{motionLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light blueprint' : 'dark obsidian'} theme`}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--accent-secondary)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent-primary)]" />
              )}
            </button>

            <MagneticButton
              variant="secondary"
              onClick={onOpenResume}
              className="hidden px-3.5 py-2 text-xs sm:inline-flex"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Resume
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] text-[var(--text-primary)] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Real-time GPU Scroll Progress Beam */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-[color-mix(in_srgb,var(--border-subtle)_45%,transparent)]"
        >
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-success)]"
            style={{
              transform: 'scaleX(var(--scroll-progress, 0))',
              willChange: 'transform',
            }}
          />
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={isReduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] md:hidden"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-4 py-4">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors ${
                        isActive
                          ? 'border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--accent-primary)_10%,transparent)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-solid)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
                      )}
                    </button>
                  );
                })}
                <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={cycleMotionMode}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-2.5 font-mono text-xs text-[var(--text-secondary)]"
                  >
                    {motionLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenResume();
                    }}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3 py-2.5 text-xs font-semibold text-slate-950"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Resume
                  </button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
