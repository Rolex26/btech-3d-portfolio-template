import * as THREE from 'three';
import type { SectionId, ThemeMode } from '../types/portfolio';
import { getPaletteForTheme } from './materials';
import { buildMorphTargetBuffers, type MorphTargetBuffers } from './MorphTargets';
import {
  CORE_FRAGMENT_SHADER,
  CORE_VERTEX_SHADER,
  HALO_FRAGMENT_SHADER,
  HALO_VERTEX_SHADER,
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
  RIBBON_FRAGMENT_SHADER,
  RIBBON_VERTEX_SHADER,
} from './shaders';

/**
 * High-craft shader-driven 3D sculpture:
 * 1. Displaced Liquid-Titanium Shader Core (3D Simplex noise + analytical normals + Fresnel)
 * 2. Volumetric Fresnel Aura Sphere (60fps zero-FBO atmospheric glow)
 * 3. 3 Sweeping Catmull-Rom Orbital Energy Ribbons with traveling light pulses
 * 4. Single-draw-call GPU Morphing Particle Constellation (1,400 - 3,200 bokeh particles)
 */
export class CoreAssembly {
  public readonly root = new THREE.Group();
  public readonly coreMesh: THREE.Mesh;
  public readonly haloMesh: THREE.Mesh;
  public readonly ribbonsGroup = new THREE.Group();
  public readonly particlesPoints: THREE.Points;

  public readonly coreMaterial: THREE.ShaderMaterial;
  public readonly haloMaterial: THREE.ShaderMaterial;
  public readonly ribbonMaterials: THREE.ShaderMaterial[] = [];
  public readonly particleMaterial: THREE.ShaderMaterial;

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly morphTargets: MorphTargetBuffers;
  private readonly particleAttributesBySection: Record<SectionId, THREE.BufferAttribute>;

  private activeFromSection: SectionId = 'hero';
  private activeToSection: SectionId = 'about';

  constructor(particleCount: number, initialTheme: ThemeMode, pixelRatio: number) {
    const palette = getPaletteForTheme(initialTheme);
    const isDark = initialTheme === 'dark' ? 1.0 : 0.0;

    // 1. Displaced Liquid-Titanium Shader Core
    const coreGeo = new THREE.IcosahedronGeometry(0.96, 5);
    this.geometries.push(coreGeo);

    this.coreMaterial = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uMorphDistort: { value: 0.42 },
        uVelocity: { value: 0 },
        uImpulse: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uBaseColor: { value: palette.coreShell.clone() },
        uAccentPrimary: { value: palette.accentPrimary.clone() },
        uAccentSecondary: { value: palette.accentSecondary.clone() },
        uIsDark: { value: isDark },
      },
    });
    this.coreMesh = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.root.add(this.coreMesh);

    // 2. Volumetric Fresnel Aura Shell
    const haloGeo = new THREE.SphereGeometry(1.42, 32, 32);
    this.geometries.push(haloGeo);

    this.haloMaterial = new THREE.ShaderMaterial({
      vertexShader: HALO_VERTEX_SHADER,
      fragmentShader: HALO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: initialTheme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uAccentPrimary: { value: palette.accentPrimary.clone() },
        uAccentSecondary: { value: palette.accentSecondary.clone() },
        uTime: { value: 0 },
        uIntensity: { value: initialTheme === 'dark' ? 0.72 : 0.34 },
      },
    });
    this.haloMesh = new THREE.Mesh(haloGeo, this.haloMaterial);
    this.root.add(this.haloMesh);

    // 3. Three Parametric Orbital Energy Ribbons
    const ribbonConfigs = [
      { rx: 1.72, ry: 1.48, rz: 0.42, tiltX: 0.48, tiltY: 0.25, speedOffset: 0.0 },
      { rx: 2.02, ry: 1.64, rz: 0.52, tiltX: -0.62, tiltY: 0.88, speedOffset: 0.33 },
      { rx: 1.88, ry: 1.82, rz: 0.36, tiltX: 1.05, tiltY: -0.44, speedOffset: 0.67 },
    ];

    for (const cfg of ribbonConfigs) {
      const pts: THREE.Vector3[] = [];
      const segments = 48;
      for (let i = 0; i < segments; i += 1) {
        const a = (i / segments) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * cfg.rx,
            Math.sin(a) * cfg.ry,
            Math.sin(a * 2) * cfg.rz,
          ),
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts, true);
      const tubeGeo = new THREE.TubeGeometry(curve, 120, 0.02, 8, true);
      this.geometries.push(tubeGeo);

      const mat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERTEX_SHADER,
        fragmentShader: RIBBON_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: initialTheme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
        uniforms: {
          uAccentPrimary: { value: palette.accentPrimary.clone() },
          uAccentSecondary: { value: palette.accentSecondary.clone() },
          uTime: { value: 0 },
          uSpeedOffset: { value: cfg.speedOffset },
          uOpacity: { value: initialTheme === 'dark' ? 0.86 : 0.65 },
        },
      });
      this.ribbonMaterials.push(mat);

      const mesh = new THREE.Mesh(tubeGeo, mat);
      mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
      this.ribbonsGroup.add(mesh);
    }
    this.root.add(this.ribbonsGroup);

    // 4. GPU Morphing Particle Constellation (1 draw call)
    this.morphTargets = buildMorphTargetBuffers(particleCount);
    this.particleAttributesBySection = {
      hero: new THREE.BufferAttribute(this.morphTargets.positionsBySection.hero, 3),
      about: new THREE.BufferAttribute(this.morphTargets.positionsBySection.about, 3),
      projects: new THREE.BufferAttribute(this.morphTargets.positionsBySection.projects, 3),
      skills: new THREE.BufferAttribute(this.morphTargets.positionsBySection.skills, 3),
      education: new THREE.BufferAttribute(this.morphTargets.positionsBySection.education, 3),
      contact: new THREE.BufferAttribute(this.morphTargets.positionsBySection.contact, 3),
    };

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', this.particleAttributesBySection.hero);
    particleGeo.setAttribute('aPosFrom', this.particleAttributesBySection.hero);
    particleGeo.setAttribute('aPosTo', this.particleAttributesBySection.about);
    particleGeo.setAttribute(
      'aSeed',
      new THREE.BufferAttribute(this.morphTargets.seeds, 3),
    );
    particleGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
    this.geometries.push(particleGeo);

    this.particleMaterial = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: initialTheme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uMorphT: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uBaseSize: { value: 52.0 },
        uVelocity: { value: 0 },
        uImpulse: { value: 0 },
        uReducedMotion: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAccentPrimary: { value: palette.accentPrimary.clone() },
        uAccentSecondary: { value: palette.accentSecondary.clone() },
        uOpacity: { value: initialTheme === 'dark' ? 0.92 : 0.72 },
      },
    });

    this.particlesPoints = new THREE.Points(particleGeo, this.particleMaterial);
    this.particlesPoints.frustumCulled = false;
    this.root.add(this.particlesPoints);
  }

  public setMorphPair(fromSection: SectionId, toSection: SectionId): void {
    if (this.activeFromSection === fromSection && this.activeToSection === toSection) {
      return;
    }
    this.activeFromSection = fromSection;
    this.activeToSection = toSection;
    const geo = this.particlesPoints.geometry;
    geo.setAttribute('aPosFrom', this.particleAttributesBySection[fromSection]);
    geo.setAttribute('aPosTo', this.particleAttributesBySection[toSection]);
  }

  public syncThemeBlending(theme: ThemeMode): void {
    const blending = theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending;
    this.haloMaterial.blending = blending;
    this.haloMaterial.needsUpdate = true;
    this.particleMaterial.blending = blending;
    this.particleMaterial.needsUpdate = true;
    for (const mat of this.ribbonMaterials) {
      mat.blending = blending;
      mat.needsUpdate = true;
    }
  }

  public dispose(): void {
    for (const geo of this.geometries) {
      geo.dispose();
    }
    this.coreMaterial.dispose();
    this.haloMaterial.dispose();
    this.particleMaterial.dispose();
    for (const mat of this.ribbonMaterials) {
      mat.dispose();
    }
  }
}
