import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ProjectsSection } from '../components/sections/ProjectsSection';
import { SkillsSection } from '../components/sections/SkillsSection';
import { MotionPreferenceProvider } from '../hooks/MotionPreferenceProvider';

describe('ProjectsSection and SkillsSection interactions', () => {
  it('filters projects by category and opens/closes Case Study modal', async () => {
    const onNotify = vi.fn();
    render(
      <MotionPreferenceProvider>
        <ProjectsSection
          highlightedSkillName={null}
          highlightedProjectIds={null}
          onClearSkillFilter={vi.fn()}
          onProjectAccentHover={vi.fn()}
          onNotify={onNotify}
        />
      </MotionPreferenceProvider>,
    );

    expect(screen.getByText('PulseEdge Telemetry')).toBeInTheDocument();
    expect(screen.getByText('LogicForge RISC-V')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Hardware & Edge' }));

    await waitFor(() => {
      expect(screen.getByText('LogicForge RISC-V')).toBeInTheDocument();
      expect(screen.queryByText('PulseEdge Telemetry')).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /inspect architecture/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('hazardDetector.ts')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('triggers skill-to-project selection when clicking project badge', () => {
    const onSelectSkillProjects = vi.fn();
    const onCategoryPulse = vi.fn();
    render(
      <MotionPreferenceProvider>
        <SkillsSection
          onSelectSkillProjects={onSelectSkillProjects}
          onCategoryPulse={onCategoryPulse}
        />
      </MotionPreferenceProvider>,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Frontend & 3D' }));
    expect(onCategoryPulse).toHaveBeenCalledTimes(1);

    const projButtons = screen.getAllByRole('button', { name: /proj/i });
    fireEvent.click(projButtons[0]);
    expect(onSelectSkillProjects).toHaveBeenCalledTimes(1);
  });
});
