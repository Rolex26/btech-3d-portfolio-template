import type { SectionId } from '../types/portfolio';
import { SECTION_ORDER } from '../hooks/useScrollProgress';

export interface MorphTargetBuffers {
  positionsBySection: Record<SectionId, Float32Array>;
  seeds: Float32Array;
  count: number;
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates 6 distinct mathematical 3D point-cloud sculptures for each scroll section
 * so the GPU vertex shader smoothly morphs 1,400–3,200 particles across stages.
 */
export function buildMorphTargetBuffers(count: number): MorphTargetBuffers {
  const seeds = new Float32Array(count * 3);
  const hero = new Float32Array(count * 3);
  const about = new Float32Array(count * 3);
  const projects = new Float32Array(count * 3);
  const skills = new Float32Array(count * 3);
  const education = new Float32Array(count * 3);
  const contact = new Float32Array(count * 3);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const gridSide = Math.max(10, Math.ceil(Math.sqrt(count)));

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const t = i / count;
    const r1 = pseudoRandom(i * 1.13 + 0.7);
    const r2 = pseudoRandom(i * 2.71 + 1.9);
    const r3 = pseudoRandom(i * 4.19 + 3.1);

    seeds[i3] = r1;
    seeds[i3 + 1] = r2;
    seeds[i3 + 2] = r3;

    // 0. HERO: 3D Trefoil Orbital Knot Reactor enveloping the shader core
    {
      const angle = t * Math.PI * 2;
      const tubeRadius = 0.24 + r2 * 0.22;
      const tubeAngle = r1 * Math.PI * 2;
      const kx = Math.sin(angle) + 2.0 * Math.sin(2.0 * angle);
      const ky = Math.cos(angle) - 2.0 * Math.cos(2.0 * angle);
      const kz = -Math.sin(3.0 * angle);
      hero[i3] = kx * 0.76 + Math.cos(tubeAngle) * tubeRadius;
      hero[i3 + 1] = ky * 0.76 + Math.sin(tubeAngle) * tubeRadius;
      hero[i3 + 2] = kz * 0.82 + (r3 - 0.5) * 0.35;
    }

    // 1. ABOUT: Dual Concentric Fibonacci Geodesic Sphere ("Neural CAD Shell")
    {
      const layerRadius = i % 3 === 0 ? 1.55 : 2.35;
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      about[i3] = Math.cos(theta) * radiusAtY * layerRadius;
      about[i3 + 1] = y * layerRadius;
      about[i3 + 2] = Math.sin(theta) * radiusAtY * layerRadius;
    }

    // 2. PROJECTS: Sweeping 3D Harmonic Wave Surface Terrain
    {
      const gx = (i % gridSide) / Math.max(1, gridSide - 1) - 0.5;
      const gz = Math.floor(i / gridSide) / Math.max(1, gridSide - 1) - 0.5;
      const wx = gx * 7.6;
      const wz = gz * 5.8;
      const wy =
        Math.sin(wx * 1.15) * 0.58 +
        Math.cos(wz * 1.35) * 0.46 +
        Math.sin((wx + wz) * 0.9) * 0.28 -
        0.5;
      projects[i3] = wx;
      projects[i3 + 1] = wy;
      projects[i3 + 2] = wz;
    }

    // 3. SKILLS: Intertwined Double-Helix Matrix with Rung Bridges
    {
      const turns = 3.2 * Math.PI * 2;
      const hAngle = t * turns;
      const y = (t - 0.5) * 4.4;
      if (i % 6 === 0) {
        const rungProgress = r1 * 2 - 1;
        skills[i3] = Math.cos(hAngle) * 1.35 * rungProgress;
        skills[i3 + 1] = y;
        skills[i3 + 2] = Math.sin(hAngle) * 1.35 * rungProgress;
      } else {
        const strand = i % 2 === 0 ? 0 : Math.PI;
        const jitter = (r2 - 0.5) * 0.16;
        skills[i3] = Math.cos(hAngle + strand) * (1.38 + jitter);
        skills[i3 + 1] = y + (r3 - 0.5) * 0.08;
        skills[i3 + 2] = Math.sin(hAngle + strand) * (1.38 + jitter);
      }
    }

    // 4. EDUCATION: Ascending Hyperbolic Spire / Architectural Vortex
    {
      const heightNorm = t;
      const y = (heightNorm - 0.5) * 4.8;
      const waistRadius = 0.58 + Math.pow(Math.abs(heightNorm - 0.5) * 2.0, 1.35) * 1.55;
      const spiralAngle = heightNorm * Math.PI * 10 + (i % 4) * (Math.PI * 0.5);
      education[i3] = Math.cos(spiralAngle) * waistRadius + (r1 - 0.5) * 0.14;
      education[i3 + 1] = y;
      education[i3 + 2] = Math.sin(spiralAngle) * waistRadius + (r2 - 0.5) * 0.14;
    }

    // 5. CONTACT: Harmonic Portal Torus Ring
    {
      const majorAngle = t * Math.PI * 2;
      const minorAngle = r1 * Math.PI * 2;
      const majorR = 2.05;
      const minorR = 0.34 + r2 * 0.16;
      contact[i3] = (majorR + minorR * Math.cos(minorAngle)) * Math.cos(majorAngle);
      contact[i3 + 1] = (majorR + minorR * Math.cos(minorAngle)) * Math.sin(majorAngle);
      contact[i3 + 2] = minorR * Math.sin(minorAngle);
    }
  }

  const positionsBySection: Record<SectionId, Float32Array> = {
    hero,
    about,
    projects,
    skills,
    education,
    contact,
  };

  for (const id of SECTION_ORDER) {
    if (!positionsBySection[id]) {
      positionsBySection[id] = hero;
    }
  }

  return {
    positionsBySection,
    seeds,
    count,
  };
}
