import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Filter,
  Sparkles,
  X,
} from 'lucide-react';
import { GitHubIcon } from '../ui/BrandIcons';
import { portfolioConfig } from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import type { PortfolioProject, ProjectCategory } from '../../types/portfolio';
import { Modal } from '../ui/Modal';
import { ProjectVisual } from '../ui/ProjectVisual';
import { SectionHeading } from '../ui/SectionHeading';
import { TiltCard } from '../ui/TiltCard';
import { MagneticButton } from '../ui/MagneticButton';

interface ProjectsSectionProps {
  highlightedSkillName: string | null;
  highlightedProjectIds: string[] | null;
  onClearSkillFilter: () => void;
  onProjectAccentHover: (accentHex: string | null) => void;
  onNotify: (kind: 'success' | 'error', text: string) => void;
}

const CATEGORIES: ProjectCategory[] = ['All', 'Systems & AI', 'Full-Stack', 'Hardware & Edge'];

/**
 * Filterable engineering project showcase with 3D perspective card tilt,
 * live 3D scene color synchronization on hover, filter skeleton transition,
 * and deep-dive architecture Case Study modal.
 */
export function ProjectsSection({
  highlightedSkillName,
  highlightedProjectIds,
  onClearSkillFilter,
  onProjectAccentHover,
  onNotify,
}: ProjectsSectionProps) {
  const { projectsSection } = portfolioConfig;
  const { isReduced } = useMotionPreference();

  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [isFiltering, setIsFiltering] = useState(false);
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const openProjectModal = (project: PortfolioProject) => {
    setCopiedSnippet(false);
    setActiveProject(project);
  };

  const closeProjectModal = () => {
    setCopiedSnippet(false);
    setActiveProject(null);
  };

  const handleCategoryChange = (category: ProjectCategory) => {
    if (category === selectedCategory) return;
    if (highlightedProjectIds) {
      onClearSkillFilter();
    }
    setSelectedCategory(category);
    if (!isReduced) {
      setIsFiltering(true);
      window.setTimeout(() => setIsFiltering(false), 160);
    }
  };

  const visibleProjects = useMemo(() => {
    if (highlightedProjectIds && highlightedProjectIds.length > 0) {
      return projectsSection.items.filter((p) => highlightedProjectIds.includes(p.id));
    }
    if (selectedCategory === 'All') {
      return projectsSection.items;
    }
    return projectsSection.items.filter((p) => p.category === selectedCategory);
  }, [highlightedProjectIds, projectsSection.items, selectedCategory]);

  const handleCopyCode = async () => {
    if (!activeProject) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(activeProject.codeSnippet.code);
      } else {
        throw new Error('Clipboard unavailable');
      }
      setCopiedSnippet(true);
      onNotify('success', `Copied ${activeProject.codeSnippet.filename} snippet.`);
      window.setTimeout(() => setCopiedSnippet(false), 1800);
    } catch {
      onNotify('error', 'Clipboard permission blocked — select and copy code manually.');
    }
  };

  return (
    <section
      id="projects"
      aria-label="Engineering Projects Gallery"
      className="relative z-10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={projectsSection.eyebrow}
            title={projectsSection.title}
            subtitle={projectsSection.subtitle}
          />

          {/* Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter projects by engineering domain"
            className="inline-flex shrink-0 flex-wrap gap-1 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1.5 backdrop-blur-md sm:flex-nowrap"
          >
            {CATEGORIES.map((category) => {
              const active = !highlightedProjectIds && selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(category)}
                  className={`relative cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${active
                    ? 'text-slate-950'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projectCategoryPill"
                      transition={
                        isReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-lg bg-[var(--accent-primary)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Skill Cross-Filter Banner */}
        {highlightedSkillName && highlightedProjectIds && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--accent-primary)_10%,transparent)] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 font-mono text-[var(--text-primary)]">
              <Filter className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>
                Showing {visibleProjects.length} project(s) built with{' '}
                <strong className="text-[var(--accent-primary)]">{highlightedSkillName}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onClearSkillFilter}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3 w-3" />
              Clear filter
            </button>
          </div>
        )}

        {/* Loading Skeleton State during category transition */}
        {isFiltering ? (
          <div
            aria-label="Updating project gallery"
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="glass-panel h-[420px] animate-pulse rounded-2xl p-6"
              >
                <div className="aspect-[16/9] w-full rounded-xl bg-[var(--bg-surface-solid)]" />
                <div className="mt-5 h-6 w-1/2 rounded bg-[var(--bg-surface-solid)]" />
                <div className="mt-3 h-4 w-5/6 rounded bg-[var(--bg-surface-solid)]" />
              </div>
            ))}
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="glass-panel mt-10 rounded-2xl p-10 text-center">
            <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
              No projects match this filter yet.
            </p>
            <button
              type="button"
              onClick={() => handleCategoryChange('All')}
              className="mt-4 cursor-pointer rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-slate-950"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  data-cursor="inspect"
                  layout={!isReduced}
                  initial={
                    isReduced
                      ? false
                      : { opacity: 0, y: 28, clipPath: 'inset(10% 0% 0% 0%)' }
                  }
                  whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                  exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.56,
                    delay: isReduced ? 0 : index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <TiltCard
                    accentHex={project.accentHex}
                    onHoverChange={(hovering) =>
                      onProjectAccentHover(hovering ? project.accentHex : null)
                    }
                    className="flex h-full flex-col p-5 sm:p-6"
                  >
                    <ProjectVisual
                      kind={project.diagramKind}
                      accentHex={project.accentHex}
                      title={project.title}
                    />

                    <div className="mt-5 flex flex-1 flex-col">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
                          <Sparkles className="h-3 w-3" style={{ color: project.accentHex }} />
                          {project.category} · {project.semester}
                        </span>
                        <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                          {project.status}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[var(--accent-secondary)]">
                        {project.tagline}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.summary}
                      </p>

                      {/* Key Metrics */}
                      <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-3">
                        {project.metrics.map((metric) => (
                          <div key={metric.label}>
                            <div className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                              {metric.label}
                            </div>
                            <div className="mt-0.5 font-display text-sm font-bold text-[var(--text-primary)]">
                              {metric.value}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Tech Stack */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                        <MagneticButton
                          variant="secondary"
                          onClick={() => openProjectModal(project)}
                          className="px-4 py-2 text-xs"
                        >
                          Inspect Architecture
                          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        </MagneticButton>

                        <div className="flex items-center gap-2">
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            aria-label={`${project.title} GitHub repository`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                          >
                            <GitHubIcon className="h-4 w-4" />
                          </a>
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              aria-label={`${project.title} live preview`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-primary)]"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Case Study Deep-Dive Modal */}
      <Modal
        open={Boolean(activeProject)}
        onClose={closeProjectModal}
        title={activeProject?.title ?? ''}
        subtitle={
          activeProject
            ? `${activeProject.category} · ${activeProject.semester} · ${activeProject.year}`
            : undefined
        }
        maxWidthClass="max-w-4xl"
      >
        {activeProject && (
          <div className="space-y-6 text-sm text-[var(--text-secondary)]">
            <ProjectVisual
              kind={activeProject.diagramKind}
              accentHex={activeProject.accentHex}
              title={activeProject.title}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-4">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                  Engineering Bottleneck
                </h4>
                <p className="mt-2 leading-relaxed">{activeProject.challenge}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-4">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                  System Architecture
                </h4>
                <p className="mt-2 leading-relaxed">{activeProject.architecture}</p>
              </div>
            </div>

            <div>
              <h4 className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Key Implementation Outcomes
              </h4>
              <ul className="space-y-2">
                {activeProject.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-success)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Code Snippet Inspection */}
            <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#05080F]">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                  <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>{activeProject.codeSnippet.filename}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-[#22D3EE] hover:text-white"
                >
                  {copiedSnippet ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                <code>{activeProject.codeSnippet.code}</code>
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <MagneticButton
                variant="secondary"
                href={activeProject.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
              >
                <GitHubIcon className="h-4 w-4" />
                View Repository
              </MagneticButton>
              {activeProject.liveUrl && (
                <MagneticButton
                  variant="primary"
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Open Live Demo
                  <ExternalLink className="h-4 w-4" />
                </MagneticButton>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
