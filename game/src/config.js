// Palette, world scale and the three gates of the sortie. One job: shared constants.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const HORIZON_Y = 318;
export const CAMERA_BACK = 940;
export const FOCAL = 1000;

export const SKY_TOP = '#0b2044';
export const SKY_MID = '#4d6f9b';
export const SUN_COLOR = '#ffd9a0';
export const HUD_CYAN = '#7ff4ff';
export const HUD_AMBER = '#ffc46b';
export const HUD_RED = '#ff7a6b';

export const RING_GATES = [
  { x: -260, y: 1720, z: 4600, radius: 420, label: '1' },
  { x: 520, y: 2180, z: 7000, radius: 390, label: '2' },
  { x: -380, y: 1960, z: 9700, radius: 370, label: '3' },
];

export const RUNWAY_NEAR = 2050;
export const RUNWAY_FAR = 3900;
export const RUNWAY_HALF_WIDTH = 260;

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function smoothNoise(x, z) {
  return (
    Math.sin(x * 0.0013) * Math.cos(z * 0.0011) * 520 +
    Math.sin(x * 0.0031 + z * 0.0022) * 230 +
    Math.cos(x * 0.0067 - z * 0.0041) * 95
  );
}

export function terrainHeight(x, z) {
  const ridge = Math.pow(Math.abs(Math.sin(x * 0.00072 + z * 0.00043)), 2.4) * 1150;
  return smoothNoise(x, z) + ridge - 260;
}
