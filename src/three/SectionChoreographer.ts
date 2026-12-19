import * as THREE from 'three';
import type { SectionId } from '../types/portfolio';
import type { ScrollTelemetryState } from '../hooks/useScrollProgress';
import { SECTION_ORDER } from '../hooks/useScrollProgress';
import type { CoreAssembly } from './CoreAssembly';

interface SectionPose {
  posX: number;
  posY: number;
  posZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  coreScale: number;
  morphDistort: number;
  ribbonSpread: number;
  camX: number;
  camY: number;
  camZ: number;
  camFov: number;
}

const SECTION_POSES: Record<SectionId, SectionPose> = {
  hero: {
    posX: 2.05,
    posY: 0.05,
    posZ: 0.2,
    rotX: 0.16,
    rotY: 0.35,
    rotZ: 0.08,
    coreScale: 1.0,
    morphDistort: 0.42,
    ribbonSpread: 1.0,
    camX: 0,
    camY: 0.12,
    camZ: 7.2,
    camFov: 42,
  },
  about: {
    posX: -2.15,
    posY: 0.0,
    posZ: -0.1,
    rotX: 0.42,
    rotY: 1.9,
    rotZ: -0.18,
    coreScale: 0.88,
    morphDistort: 0.65,
    ribbonSpread: 1.24,
    camX: -0.25,
    camY: 0.2,
    camZ: 7.7,
    camFov: 44,
  },
  projects: {
    posX: 0.0,
    posY: 0.2,
    posZ: -1.45,
    rotX: -0.28,
    rotY: 3.45,
    rotZ: 0.22,
    coreScale: 0.82,
    morphDistort: 0.44,
    ribbonSpread: 1.38,
    camX: 0,
    camY: 0.35,
    camZ: 8.2,
    camFov: 46,
  },
  skills: {
    posX: 2.15,
    posY: -0.05,
    posZ: -0.15,
    rotX: 0.56,
    rotY: 5.1,
    rotZ: -0.12,
    coreScale: 0.92,
    morphDistort: 0.52,
    ribbonSpread: 1.15,
    camX: 0.18,
    camY: 0.1,
    camZ: 7.6,
    camFov: 43,
  },
  education: {
    posX: -2.05,
    posY: 0.08,
    posZ: -0.2,
    rotX: 0.18,
    rotY: 6.75,
    rotZ: 0.26,
    coreScale: 0.86,
    morphDistort: 0.36,
    ribbonSpread: 1.28,
    camX: -0.15,
    camY: -0.2,
    camZ: 7.9,
    camFov: 44,
  },
  contact: {
    posX: 1.85,
    posY: 0.0,
    posZ: 0.1,
    rotX: 0.24,
    rotY: 8.2,
    rotZ: 0.0,
    coreScale: 0.94,
    morphDistort: 0.22,
    ribbonSpread: 1.06,
    camX: 0.1,
    camY: 0.05,
    camZ: 7.4,
    camFov: 42,
  },
};

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Orchestrates camera flight paths, FOV breathing, shader morph uniforms,
 * ribbon precession, and GPU particle morph pair transitions across sections.
 */
export class SectionChoreographer {
  private currentPosX = SECTION_POSES.hero.posX;
  private currentPosY = SECTION_POSES.hero.posY;
  private currentPosZ = SECTION_POSES.hero.posZ;
  private currentRotX = SECTION_POSES.hero.rotX;
  private currentRotY = SECTION_POSES.hero.rotY;
  private currentRotZ = SECTION_POSES.hero.rotZ;
  private currentCoreScale = SECTION_POSES.hero.coreScale;
  private currentDistort = SECTION_POSES.hero.morphDistort;
  private currentRibbonSpread = SECTION_POSES.hero.ribbonSpread;
  private currentMorphT = 0;

  private currentCamX = SECTION_POSES.hero.camX;
  private currentCamY = SECTION_POSES.hero.camY;
  private currentCamZ = SECTION_POSES.hero.camZ;
  private currentCamFov = SECTION_POSES.hero.camFov;

  public update(
    dt: number,
    elapsed: number,
    aspect: number,
    viewportWidth: number,
    telemetry: ScrollTelemetryState,
    assembly: CoreAssembly,
    camera: THREE.PerspectiveCamera,
    reducedMotion: boolean,
  ): void {
    const p = telemetry.progress;
    const anchors = telemetry.anchors;

    let fromId: SectionId = SECTION_ORDER[0];
    let toId: SectionId = SECTION_ORDER[1];
    let rawLocalT = 0;

    for (let i = 0; i < SECTION_ORDER.length - 1; i += 1) {
      const curr = SECTION_ORDER[i];
      const next = SECTION_ORDER[i + 1];
      const a0 = anchors[curr];
      const a1 = anchors[next];

      if (p <= a0 && i === 0) {
        fromId = curr;
        toId = next;
        rawLocalT = 0;
        break;
      }
      if (p >= a0 && p <= a1) {
        fromId = curr;
        toId = next;
        rawLocalT = smoothstep01((p - a0) / Math.max(0.001, a1 - a0));
        break;
      }
      if (i === SECTION_ORDER.length - 2 && p >= a1) {
        fromId = curr;
        toId = next;
        rawLocalT = 1;
      }
    }

    // Bind active GPU morph attributes for this scroll span
    assembly.setMorphPair(fromId, toId);

    const fromPose = SECTION_POSES[fromId];
    const toPose = SECTION_POSES[toId];

    const isMobile = viewportWidth < 768;
    const isTablet = viewportWidth >= 768 && viewportWidth < 1024;
    const desktopWeight = isMobile ? 0.08 : isTablet ? 0.55 : 1.0;
    const mobileScaleFactor = isMobile ? 0.68 : isTablet ? 0.84 : 1.0;
    const aspectPullback = aspect < 0.85 ? (0.85 - aspect) * 6.5 : 0;

    const targetPosX =
      THREE.MathUtils.lerp(fromPose.posX, toPose.posX, rawLocalT) * desktopWeight;
    const targetPosY =
      THREE.MathUtils.lerp(fromPose.posY, toPose.posY, rawLocalT) + (isMobile ? 0.6 : 0);
    const targetPosZ = THREE.MathUtils.lerp(fromPose.posZ, toPose.posZ, rawLocalT);

    const targetRotX =
      THREE.MathUtils.lerp(fromPose.rotX, toPose.rotX, rawLocalT) +
      telemetry.dragPitch +
      (reducedMotion ? 0 : telemetry.pointerY * 0.22);
    const targetRotY =
      THREE.MathUtils.lerp(fromPose.rotY, toPose.rotY, rawLocalT) +
      telemetry.dragYaw +
      (reducedMotion ? 0 : telemetry.pointerX * 0.28 + elapsed * 0.16);
    const targetRotZ = THREE.MathUtils.lerp(fromPose.rotZ, toPose.rotZ, rawLocalT);

    const targetCoreScale =
      THREE.MathUtils.lerp(fromPose.coreScale, toPose.coreScale, rawLocalT) *
      mobileScaleFactor *
      (1 + telemetry.impulseBoost * 0.08);
    const targetDistort = THREE.MathUtils.lerp(
      fromPose.morphDistort,
      toPose.morphDistort,
      rawLocalT,
    );
    const targetRibbonSpread = THREE.MathUtils.lerp(
      fromPose.ribbonSpread,
      toPose.ribbonSpread,
      rawLocalT,
    );

    const targetCamX =
      THREE.MathUtils.lerp(fromPose.camX, toPose.camX, rawLocalT) * desktopWeight +
      (reducedMotion ? 0 : telemetry.pointerX * 0.28);
    const targetCamY =
      THREE.MathUtils.lerp(fromPose.camY, toPose.camY, rawLocalT) +
      (reducedMotion ? 0 : telemetry.pointerY * 0.2);
    const targetCamZ =
      THREE.MathUtils.lerp(fromPose.camZ, toPose.camZ, rawLocalT) + aspectPullback;
    const targetCamFov =
      THREE.MathUtils.lerp(fromPose.camFov, toPose.camFov, rawLocalT) +
      Math.min(4, Math.abs(telemetry.velocity) * 5.0);

    const dampLambda = reducedMotion ? 16 : 6.4;
    this.currentPosX = THREE.MathUtils.damp(this.currentPosX, targetPosX, dampLambda, dt);
    this.currentPosY = THREE.MathUtils.damp(this.currentPosY, targetPosY, dampLambda, dt);
    this.currentPosZ = THREE.MathUtils.damp(this.currentPosZ, targetPosZ, dampLambda, dt);

    this.currentRotX = THREE.MathUtils.damp(this.currentRotX, targetRotX, dampLambda, dt);
    this.currentRotY = THREE.MathUtils.damp(this.currentRotY, targetRotY, dampLambda, dt);
    this.currentRotZ = THREE.MathUtils.damp(this.currentRotZ, targetRotZ, dampLambda, dt);

    this.currentCoreScale = THREE.MathUtils.damp(
      this.currentCoreScale,
      targetCoreScale,
      dampLambda,
      dt,
    );
    this.currentDistort = THREE.MathUtils.damp(
      this.currentDistort,
      targetDistort,
      dampLambda,
      dt,
    );
    this.currentRibbonSpread = THREE.MathUtils.damp(
      this.currentRibbonSpread,
      targetRibbonSpread,
      dampLambda,
      dt,
    );
    this.currentMorphT = THREE.MathUtils.damp(this.currentMorphT, rawLocalT, 8.0, dt);

    this.currentCamX = THREE.MathUtils.damp(this.currentCamX, targetCamX, 5.5, dt);
    this.currentCamY = THREE.MathUtils.damp(this.currentCamY, targetCamY, 5.5, dt);
    this.currentCamZ = THREE.MathUtils.damp(this.currentCamZ, targetCamZ, 5.5, dt);
    this.currentCamFov = THREE.MathUtils.damp(this.currentCamFov, targetCamFov, 5.5, dt);

    // Apply transforms
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.08;
    assembly.root.position.set(this.currentPosX, this.currentPosY + bob, this.currentPosZ);
    assembly.root.rotation.set(this.currentRotX, this.currentRotY, this.currentRotZ);
    assembly.root.scale.setScalar(mobileScaleFactor);

    assembly.coreMesh.scale.setScalar(this.currentCoreScale);
    assembly.haloMesh.scale.setScalar(this.currentCoreScale * (1.0 + telemetry.impulseBoost * 0.14));

    // Precess parametric ribbons
    assembly.ribbonsGroup.scale.setScalar(this.currentRibbonSpread);
    if (!reducedMotion) {
      assembly.ribbonsGroup.children.forEach((ribbon, idx) => {
        const sign = idx % 2 === 0 ? 1 : -1;
        ribbon.rotation.z = elapsed * 0.24 * sign + idx * 1.1;
        ribbon.rotation.x += dt * 0.08 * sign;
      });
    }

    camera.position.set(this.currentCamX, this.currentCamY, this.currentCamZ);
    if (Math.abs(camera.fov - this.currentCamFov) > 0.05) {
      camera.fov = this.currentCamFov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(this.currentPosX * 0.24, this.currentPosY * 0.24, 0);

    // Push uniforms directly to GPU shaders (zero React overhead)
    assembly.coreMaterial.uniforms.uTime.value = elapsed;
    assembly.coreMaterial.uniforms.uMorphDistort.value = this.currentDistort;
    assembly.coreMaterial.uniforms.uVelocity.value = telemetry.velocity;
    assembly.coreMaterial.uniforms.uImpulse.value = telemetry.impulseBoost;
    assembly.coreMaterial.uniforms.uPointer.value.set(telemetry.pointerX, telemetry.pointerY);

    assembly.haloMaterial.uniforms.uTime.value = elapsed;
    for (const mat of assembly.ribbonMaterials) {
      mat.uniforms.uTime.value = elapsed + Math.abs(telemetry.velocity) * 0.4;
    }

    assembly.particleMaterial.uniforms.uTime.value = elapsed;
    assembly.particleMaterial.uniforms.uMorphT.value = this.currentMorphT;
    assembly.particleMaterial.uniforms.uVelocity.value = telemetry.velocity;
    assembly.particleMaterial.uniforms.uImpulse.value = telemetry.impulseBoost;
    assembly.particleMaterial.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    assembly.particleMaterial.uniforms.uPointer.value.set(
      telemetry.pointerX,
      telemetry.pointerY,
    );
  }
}
