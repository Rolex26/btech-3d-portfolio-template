/**
 * Pure WebGL-compatible GLSL shaders (strict float literals, no built-in redeclarations).
 * Powers the displaced liquid-titanium core, Fresnel volumetric aura, kinetic spline ribbons,
 * and single-draw-call curl-noise morphing particle constellation.
 */

const SIMPLEX_NOISE_3D_GLSL = /* glsl */ `
vec4 permute(vec4 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod(i, 289.0);
  vec4 p = permute(
    permute(
      permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0)
    )
    + i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

export const CORE_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uMorphDistort;
uniform float uVelocity;
uniform float uImpulse;
uniform vec2 uPointer;

varying vec3 vNormalWorld;
varying vec3 vWorldPos;
varying float vDisplacement;
varying float vFresnelSeed;

${SIMPLEX_NOISE_3D_GLSL}

vec3 displacedPoint(vec3 p) {
  float freq = 1.55 + uMorphDistort * 0.85;
  float speed = uTime * 0.42;
  float n1 = snoise(p * freq + vec3(speed, -speed * 0.6, speed * 0.35));
  float n2 = snoise(p * (freq * 2.15) - vec3(speed * 0.7, speed * 0.4, 0.0)) * 0.45;
  float ripple = sin(p.y * 6.5 - uTime * 2.6) * (0.04 + abs(uVelocity) * 0.14 + uImpulse * 0.16);
  float pointerWave = dot(normalize(p.xy + vec2(0.0001)), uPointer) * 0.06;
  float amp = 0.14 + uMorphDistort * 0.18 + uImpulse * 0.12;
  float disp = (n1 + n2) * amp + ripple + pointerWave;
  return p + normalize(p) * disp;
}

void main() {
  vec3 pos = displacedPoint(position);

  // Finite-difference tangent normal perturbation for liquid specular highlights
  float eps = 0.04;
  vec3 tangent1 = normalize(abs(normal.x) < 0.9 ? cross(normal, vec3(1.0, 0.0, 0.0)) : cross(normal, vec3(0.0, 1.0, 0.0)));
  vec3 tangent2 = normalize(cross(normal, tangent1));
  vec3 p1 = displacedPoint(position + tangent1 * eps);
  vec3 p2 = displacedPoint(position + tangent2 * eps);
  vec3 computedNormal = normalize(cross(p1 - pos, p2 - pos));
  if (dot(computedNormal, normal) < 0.0) {
    computedNormal = -computedNormal;
  }

  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPos.xyz;
  vNormalWorld = normalize(mat3(modelMatrix) * computedNormal);
  vDisplacement = length(pos) - length(position);
  vFresnelSeed = clamp(vDisplacement * 2.5 + 0.5, 0.0, 1.0);

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const CORE_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uBaseColor;
uniform vec3 uAccentPrimary;
uniform vec3 uAccentSecondary;
uniform float uTime;
uniform float uIsDark;
uniform float uImpulse;

varying vec3 vNormalWorld;
varying vec3 vWorldPos;
varying float vDisplacement;
varying float vFresnelSeed;

void main() {
  vec3 N = normalize(vNormalWorld);
  vec3 V = normalize(cameraPosition - vWorldPos);

  float NdotV = max(dot(N, V), 0.0);
  float fresnel = pow(1.0 - NdotV, 2.6);

  // Dual studio directional key & rim reflections
  vec3 keyDir = normalize(vec3(0.6, 0.85, 0.7));
  vec3 rimDir = normalize(vec3(-0.85, 0.35, -0.5));
  vec3 Hkey = normalize(keyDir + V);
  vec3 Hrim = normalize(rimDir + V);

  float diff = max(dot(N, keyDir), 0.0) * 0.65 + 0.32;
  float specKey = pow(max(dot(N, Hkey), 0.0), 36.0);
  float specRim = pow(max(dot(N, Hrim), 0.0), 18.0);

  // Iridescent phase shift across displaced ridges
  float ridgeMix = smoothstep(-0.14, 0.24, vDisplacement);
  vec3 iridescent = mix(uAccentPrimary, uAccentSecondary, clamp(ridgeMix * 0.85 + fresnel * 0.45, 0.0, 1.0));

  // Subtle precision CAD contour lines
  float contourWave = abs(fract(vWorldPos.y * 7.5 - uTime * 0.28) - 0.5);
  float contourLine = 1.0 - smoothstep(0.0, 0.06, contourWave);

  vec3 surface = uBaseColor * diff;
  surface += iridescent * (fresnel * (1.15 + uIsDark * 0.55) + ridgeMix * 0.28);
  surface += uAccentPrimary * (specKey * 1.15 + contourLine * 0.3);
  surface += uAccentSecondary * (specRim * 0.8 + uImpulse * 0.32 * fresnel);

  float alpha = mix(0.92, 0.98, fresnel);
  gl_FragColor = vec4(surface, alpha);
}
`;

export const HALO_VERTEX_SHADER = /* glsl */ `
varying vec3 vNormalWorld;
varying vec3 vWorldPos;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const HALO_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uAccentPrimary;
uniform vec3 uAccentSecondary;
uniform float uTime;
uniform float uIntensity;

varying vec3 vNormalWorld;
varying vec3 vWorldPos;

void main() {
  vec3 N = normalize(vNormalWorld);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 3.4);
  float pulse = 0.82 + 0.18 * sin(uTime * 1.8 + vWorldPos.y * 2.0);
  vec3 col = mix(uAccentPrimary, uAccentSecondary, 0.28 + 0.22 * sin(uTime * 0.7 + vWorldPos.x));
  gl_FragColor = vec4(col, rim * uIntensity * pulse);
}
`;

export const RIBBON_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalWorld;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const RIBBON_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uAccentPrimary;
uniform vec3 uAccentSecondary;
uniform float uTime;
uniform float uSpeedOffset;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vNormalWorld;
varying vec3 vWorldPos;

void main() {
  vec3 N = normalize(vNormalWorld);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 1.8);

  // Traveling energy pulses along spline length (vUv.x)
  float phase = fract(vUv.x * 2.0 - uTime * 0.38 - uSpeedOffset);
  float packet = smoothstep(0.0, 0.14, phase) * (1.0 - smoothstep(0.14, 0.42, phase));

  vec3 baseCol = mix(uAccentPrimary, uAccentSecondary, packet);
  float alpha = (0.18 + fresnel * 0.35 + packet * 0.82) * uOpacity;
  gl_FragColor = vec4(baseCol * (0.9 + packet * 0.9), clamp(alpha, 0.0, 1.0));
}
`;

export const PARTICLE_VERTEX_SHADER = /* glsl */ `
attribute vec3 aPosFrom;
attribute vec3 aPosTo;
attribute vec3 aSeed;

uniform float uTime;
uniform float uMorphT;
uniform float uPixelRatio;
uniform float uBaseSize;
uniform float uVelocity;
uniform float uImpulse;
uniform float uReducedMotion;
uniform vec2 uPointer;

varying float vMix;
varying float vPulse;
varying float vDepthFade;

${SIMPLEX_NOISE_3D_GLSL}

void main() {
  float t = smoothstep(0.0, 1.0, uMorphT);
  vec3 basePos = mix(aPosFrom, aPosTo, t);

  // Curl-like orbital swirl burst during stage transitions
  float transitionArc = sin(t * 3.14159265);
  float swirlStrength = (transitionArc * 1.15 + uImpulse * 0.55 + abs(uVelocity) * 0.38) * (1.0 - uReducedMotion);

  vec3 noiseCoord = basePos * 0.48 + vec3(uTime * 0.22, aSeed.x * 4.0, aSeed.y * 4.0);
  vec3 swirlOffset = vec3(
    snoise(noiseCoord),
    snoise(noiseCoord + vec3(17.3, 9.1, 4.7)),
    snoise(noiseCoord + vec3(31.7, 2.4, 13.9))
  ) * swirlStrength;

  // Ambient organic breathing drift
  float drift = (1.0 - uReducedMotion) * 0.065;
  vec3 ambient = vec3(
    sin(uTime * 0.9 + aSeed.x * 6.2831),
    cos(uTime * 0.75 + aSeed.y * 6.2831),
    sin(uTime * 0.85 + aSeed.z * 6.2831)
  ) * drift;

  // Subtle interactive pointer repulsion in XY
  vec3 finalPos = basePos + swirlOffset + ambient;
  vec2 deltaPointer = finalPos.xy - uPointer * 2.4;
  float pointerDist = length(deltaPointer);
  float repel = smoothstep(1.8, 0.0, pointerDist) * 0.28 * (1.0 - uReducedMotion);
  finalPos.xy += normalize(deltaPointer + vec2(0.0001)) * repel;

  vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depthDist = max(1.5, -mvPosition.z);
  float sizeJitter = 0.68 + aSeed.z * 0.72 + transitionArc * 0.45;
  gl_PointSize = clamp((uBaseSize * sizeJitter * uPixelRatio) / depthDist, 1.5, 22.0);

  vMix = fract(aSeed.x * 1.7 + t * 0.25);
  vPulse = 0.65 + 0.35 * sin(uTime * 2.2 + aSeed.y * 12.0);
  vDepthFade = smoothstep(18.0, 2.5, depthDist);
}
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uAccentPrimary;
uniform vec3 uAccentSecondary;
uniform float uOpacity;

varying float vMix;
varying float vPulse;
varying float vDepthFade;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);
  if (dist > 0.5) discard;

  float glow = smoothstep(0.5, 0.06, dist);
  float core = smoothstep(0.22, 0.0, dist);

  vec3 color = mix(uAccentPrimary, uAccentSecondary, smoothstep(0.68, 0.96, vMix));
  color += vec3(0.28) * core;

  float alpha = glow * vPulse * vDepthFade * uOpacity;
  gl_FragColor = vec4(color, alpha);
}
`;
