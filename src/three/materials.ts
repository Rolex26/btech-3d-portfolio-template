import * as THREE from 'three';
import type { ThemeMode } from '../types/portfolio';

export interface ScenePalette {
  background: THREE.Color;
  coreShell: THREE.Color;
  accentPrimary: THREE.Color;
  accentSecondary: THREE.Color;
  fogDensity: number;
}

const DARK_PALETTE: ScenePalette = {
  background: new THREE.Color('#070B12'),
  coreShell: new THREE.Color('#0F1E34'),
  accentPrimary: new THREE.Color('#22D3EE'),
  accentSecondary: new THREE.Color('#F59E0B'),
  fogDensity: 0.038,
};

const LIGHT_PALETTE: ScenePalette = {
  background: new THREE.Color('#F4F7FB'),
  coreShell: new THREE.Color('#CBD5E1'),
  accentPrimary: new THREE.Color('#0284C7'),
  accentSecondary: new THREE.Color('#D97706'),
  fogDensity: 0.032,
};

export function getPaletteForTheme(theme: ThemeMode): ScenePalette {
  return theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
}
