import { ArrowUp, Code2 } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolio';
import type { SectionId } from '../../types/portfolio';
import { MagneticButton } from '../ui/MagneticButton';

interface FooterProps {
  onNavigate: (sectionId: SectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { student } = portfolioConfig;

  return (
    <footer className="relative z-10 border-t border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_90%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-display text-base font-bold text-[var(--text-primary)]">
            <Code2 className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{student.name}</span>
            <span className="font-mono text-xs font-normal text-[var(--text-muted)]">
              · {student.yearAndBranch}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Engineered with React, TypeScript, Three.js, GSAP &amp; Framer Motion. Customize all
            profile data in{' '}
            <code className="rounded bg-[var(--bg-surface-solid)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--accent-primary)]">
              src/data/portfolio.ts
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <nav aria-label="Footer quick links" className="flex flex-wrap gap-4 text-xs font-medium text-[var(--text-secondary)]">
            {(['about', 'projects', 'skills', 'education', 'contact'] as SectionId[]).map(
              (section) => (
                <button
                  key={section}
                  type="button"
                  onClick={() => onNavigate(section)}
                  className="cursor-pointer capitalize transition-colors hover:text-[var(--accent-primary)]"
                >
                  {section}
                </button>
              ),
            )}
          </nav>

          <MagneticButton
            variant="secondary"
            onClick={() => onNavigate('hero')}
            aria-label="Scroll back to top"
            className="px-3.5 py-2 text-xs"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Top
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
}
