import { describe, expect, it } from 'vitest';
import { portfolioConfig } from '../data/portfolio';
import { detectRenderCapabilities } from '../three/capabilities';
import { buildMorphTargetBuffers } from '../three/MorphTargets';

describe('portfolioConfig integrity', () => {
  it('defines essential student details and all 4 engineering projects', () => {
    expect(portfolioConfig.student.name.length).toBeGreaterThan(1);
    expect(portfolioConfig.student.email).toMatch(/@/);
    expect(portfolioConfig.projectsSection.items.length).toBeGreaterThanOrEqual(4);
    expect(portfolioConfig.educationSection.milestones.length).toBeGreaterThanOrEqual(3);
  });

  it('keeps project IDs unique and valid for every skill cross-reference', () => {
    const projectIds = new Set(portfolioConfig.projectsSection.items.map((p) => p.id));
    expect(projectIds.size).toBe(portfolioConfig.projectsSection.items.length);

    for (const skill of portfolioConfig.skillsSection.items) {
      expect(skill.proficiency).toBeGreaterThan(0);
      expect(skill.proficiency).toBeLessThanOrEqual(100);
      for (const linkedId of skill.projectIds) {
        expect(projectIds.has(linkedId)).toBe(true);
      }
    }
  });

  it('gracefully reports non-throwing render capabilities in non-WebGL jsdom', () => {
    const caps = detectRenderCapabilities();
    expect(typeof caps.webglSupported).toBe('boolean');
    expect(caps.recommendedDpr).toBeGreaterThanOrEqual(1);
    expect(caps.particleCount).toBeGreaterThan(0);
  });

  it('generates finite 3D morph target point clouds for all six scroll sections', () => {
    const morph = buildMorphTargetBuffers(120);
    expect(morph.count).toBe(120);
    for (const key of ['hero', 'about', 'projects', 'skills', 'education', 'contact'] as const) {
      const buf = morph.positionsBySection[key];
      expect(buf.length).toBe(360);
      expect(buf.every((n) => Number.isFinite(n))).toBe(true);
    }
  });
});
