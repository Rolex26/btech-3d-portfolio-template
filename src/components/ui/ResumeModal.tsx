import { useEffect, useState } from 'react';
import { Download, Printer, FileCheck2 } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolio';
import { Modal } from './Modal';
import { MagneticButton } from './MagneticButton';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (kind: 'success' | 'error', text: string) => void;
}

function ResumePreviewContent({
  onNotify,
}: {
  onNotify: (kind: 'success' | 'error', text: string) => void;
}) {
  const [isLoadingPreview, setIsLoadingPreview] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoadingPreview(false), 240);
    return () => window.clearTimeout(timer);
  }, []);

  const handleDownloadSummary = () => {
    try {
      const { student, about, projectsSection, educationSection, skillsSection } = portfolioConfig;
      const lines = [
        `${student.name.toUpperCase()} — ${student.role}`,
        `${student.yearAndBranch} | ${student.institution}`,
        `Location: ${student.location} | Email: ${student.email}`,
        '',
        'EDUCATION',
        ...educationSection.milestones.map(
          (m) => `- ${m.title} (${m.period}) — ${m.scoreLabel}\n  ${m.institution}`,
        ),
        '',
        'KEY PROJECTS',
        ...projectsSection.items.map(
          (p) => `- ${p.title}: ${p.tagline}\n  Stack: ${p.techStack.join(', ')}\n  ${p.summary}`,
        ),
        '',
        'TECHNICAL SKILLS',
        ...skillsSection.categories.map((cat) => {
          const names = skillsSection.items
            .filter((s) => s.category === cat.id)
            .map((s) => s.name)
            .join(', ');
          return `- ${cat.label}: ${names}`;
        }),
        '',
        'CORE COURSEWORK',
        ...about.coreCoursework.map((c) => `- ${c.code} ${c.name} (${c.status})`),
      ];

      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${student.name.toLowerCase().replace(/\s+/g, '-')}-btech-resume.txt`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      onNotify('success', 'Resume summary downloaded (.txt).');
    } catch {
      onNotify('error', 'Unable to download resume file in this browser.');
    }
  };

  const handlePrintPdf = () => {
    try {
      window.print();
    } catch {
      onNotify('error', 'Print dialog is unavailable in this environment.');
    }
  };

  const { student, about, projectsSection, educationSection, skillsSection } = portfolioConfig;

  if (isLoadingPreview) {
    return (
      <div className="space-y-4 py-6" aria-label="Loading resume preview">
        <div className="h-6 w-2/3 animate-pulse rounded-md bg-[var(--bg-surface-solid)]" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-[var(--bg-surface-solid)]" />
        <div className="h-36 w-full animate-pulse rounded-xl bg-[var(--bg-surface-solid)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 text-sm text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-4">
        <div className="flex items-center gap-2.5 font-mono text-xs text-[var(--accent-success)]">
          <FileCheck2 className="h-4 w-4" />
          <span>Synced dynamically from portfolio configuration</span>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <MagneticButton
            variant="secondary"
            onClick={handleDownloadSummary}
            className="px-3.5 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Download .TXT
          </MagneticButton>
          <MagneticButton variant="primary" onClick={handlePrintPdf} className="px-3.5 py-2 text-xs">
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </MagneticButton>
        </div>
      </div>

      <section className="space-y-2 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-lg font-bold text-[var(--text-primary)]">{student.name}</h4>
          <span className="font-mono text-xs text-[var(--accent-primary)]">{student.email}</span>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          {student.institution} · {student.location} · {student.availabilityBadge}
        </p>
      </section>

      <section className="space-y-2">
        <h5 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          Education
        </h5>
        {educationSection.milestones.slice(0, 2).map((m) => (
          <div
            key={m.id}
            className="flex flex-wrap justify-between gap-2 rounded-lg border border-[var(--border-subtle)] p-3"
          >
            <div>
              <p className="font-semibold text-[var(--text-primary)]">{m.title}</p>
              <p className="text-xs text-[var(--text-muted)]">{m.institution}</p>
            </div>
            <div className="text-right font-mono text-xs">
              <p className="text-[var(--accent-secondary)]">{m.scoreLabel}</p>
              <p className="text-[var(--text-muted)]">{m.period}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h5 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          Engineering Projects
        </h5>
        <div className="grid gap-3 sm:grid-cols-2">
          {projectsSection.items.map((proj) => (
            <div key={proj.id} className="rounded-lg border border-[var(--border-subtle)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{proj.title}</span>
                <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                  {proj.semester}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed">{proj.tagline}</p>
              <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">
                {proj.techStack.slice(0, 4).join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <h5 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Technical Matrix
          </h5>
          <div className="space-y-1.5 text-xs">
            {skillsSection.categories.map((cat) => (
              <p key={cat.id}>
                <strong className="text-[var(--text-primary)]">{cat.label}: </strong>
                {skillsSection.items
                  .filter((s) => s.category === cat.id)
                  .map((s) => s.name)
                  .join(', ')}
              </p>
            ))}
          </div>
        </div>
        <div>
          <h5 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Core CS Coursework
          </h5>
          <ul className="space-y-1 text-xs">
            {about.coreCoursework.map((course) => (
              <li key={course.code} className="flex justify-between gap-2">
                <span>
                  <span className="font-mono text-[var(--text-muted)]">{course.code}</span>{' '}
                  {course.name}
                </span>
                <span className="font-mono text-[11px] text-[var(--accent-secondary)]">
                  {course.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

/**
 * Interactive CV/Resume preview generated directly from the single-source portfolioConfig,
 * featuring realistic loading feedback, print-to-PDF support, and plain-text export.
 */
export function ResumeModal({ open, onClose, onNotify }: ResumeModalProps) {
  const { student } = portfolioConfig;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${student.name} — Engineering Resume`}
      subtitle={`${student.yearAndBranch} · ${student.resumeUpdated}`}
      maxWidthClass="max-w-4xl"
    >
      {open && <ResumePreviewContent onNotify={onNotify} />}
    </Modal>
  );
}
