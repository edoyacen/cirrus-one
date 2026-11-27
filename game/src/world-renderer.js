// One job: draw the sky, the recognisable archipelago, the runway and the gates.
import {
  CANVAS_W, CANVAS_H, HORIZON_Y, CAMERA_BACK, FOCAL,
  SKY_TOP, SKY_MID, SUN_COLOR, RING_GATES,
  RUNWAY_NEAR, RUNWAY_FAR, RUNWAY_HALF_WIDTH,
  terrainHeight, smoothNoise, clamp,
} from './config.js';

export function project(worldX, worldY, worldZ, state) {
  const dx = worldX - state.x;
  const dz = worldZ - state.z;
  const cosH = Math.cos(state.heading);
  const sinH = Math.sin(state.heading);
  const rx = dx * cosH - dz * sinH;
  const rz = dx * sinH + dz * cosH;
  const depth = rz + CAMERA_BACK;
  if (depth < 60) return null;
  const scale = FOCAL / depth;
  const cameraY = state.y - 90 + state.pitch * 130;
  return {
    x: CANVAS_W / 2 + rx * scale,
    y: HORIZON_Y - (worldY - cameraY) * scale,
    scale,
    depth,
  };
}

export function drawSky(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 180);
  sky.addColorStop(0, SKY_TOP);
  sky.addColorStop(0.62, SKY_MID);
  sky.addColorStop(1, '#e8b489');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, HORIZON_Y + 200);

  const sunX = CANVAS_W * 0.76 - state.heading * 190;
  const glow = ctx.createRadialGradient(sunX, 176, 8, sunX, 176, 220);
  glow.addColorStop(0, SUN_COLOR);
  glow.addColorStop(0.3, 'rgba(255,208,150,0.55)');
  glow.addColorStop(1, 'rgba(255,208,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 230, 0, 460, 420);
  ctx.fillStyle = '#fff2d6';
  ctx.beginPath();
  ctx.arc(sunX, 176, 34, 0, Math.PI * 2);
  ctx.fill();

  // Layered cloud banks drift with the heading, keeping the scene alive.
  for (let band = 0; band < 3; band += 1) {
    const offset = ((state.heading * (140 + band * 90)) % 1900) - 950;
    ctx.fillStyle = ['rgba(255,238,220,0.30)', 'rgba(220,231,247,0.26)', 'rgba(255,224,196,0.22)'][band];
    for (let i = -1; i < 4; i += 1) {
      const cx = i * 560 + offset + band * 170;
      const cy = 118 + band * 66;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 190, 22 + band * 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 96, cy + 8, 130, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawTerrain(ctx, state) {
  const zStart = Math.floor((state.z + 120) / 420) * 420;
  for (let z = zStart + 8800; z >= zStart - 400; z -= 420) {
    for (let x = -7200; x < 7200; x += 560) {
      const corners = [
        project(x, terrainHeight(x, z), z, state),
        project(x + 560, terrainHeight(x + 560, z), z, state),
        project(x + 560, terrainHeight(x + 560, z + 420), z + 420, state),
        project(x, terrainHeight(x, z + 420), z + 420, state),
      ];
      if (corners.some((p) => p === null)) continue;
      const meanHeight = terrainHeight(x + 280, z + 210);
      const light = clamp(0.38 + meanHeight / 1800, 0.2, 0.95);
      const haze = clamp((corners[0].depth - 1000) / 9000, 0, 0.62);
      const green = Math.round(90 + light * 66 + haze * 60);
      const blue = Math.round(62 + light * 46 + haze * 92);
      ctx.fillStyle = `rgb(${Math.round(58 + light * 72 + haze * 70)},${green},${blue})`;
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y);
      for (let i = 1; i < 4; i += 1) ctx.lineTo(corners[i].x, corners[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(180,230,225,${0.10 - haze * 0.07})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Shorelines pick out the islands instead of leaving a flat green field.
  ctx.strokeStyle = 'rgba(244,226,186,0.34)';
  ctx.lineWidth = 2;
  for (let z = zStart + 8200; z >= zStart; z -= 840) {
    ctx.beginPath();
    let started = false;
    for (let x = -7200; x <= 7200; x += 280) {
      const p = project(x, 26 + smoothNoise(x, z) * 0.04, z, state);
      if (!p) continue;
      if (!started) { ctx.moveTo(p.x, p.y); started = true; } else { ctx.lineTo(p.x, p.y); }
    }
    ctx.stroke();
  }
}

export function drawRunway(ctx, state) {
  const half = RUNWAY_HALF_WIDTH;
  const corners = [
    project(-half, 30, RUNWAY_NEAR, state),
    project(half, 30, RUNWAY_NEAR, state),
    project(half, 30, RUNWAY_FAR, state),
    project(-half, 30, RUNWAY_FAR, state),
  ];
  if (corners.some((p) => p === null)) return;
  ctx.fillStyle = '#29313d';
  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y);
  for (let i = 1; i < 4; i += 1) ctx.lineTo(corners[i].x, corners[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f6eacb';
  ctx.lineWidth = 3;
  ctx.stroke();

  for (let z = RUNWAY_NEAR + 90; z < RUNWAY_FAR - 160; z += 240) {
    const a = project(-36, 32, z, state);
    const b = project(36, 32, z + 150, state);
    if (!a || !b) continue;
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 24, b.y);
    ctx.lineTo(b.x - 24, b.y);
    ctx.lineTo(a.x, a.y);
    ctx.fill();
  }
  for (let i = -4; i <= 4; i += 1) {
    const a = project(i * 60 - 22, 32, RUNWAY_FAR - 220, state);
    const b = project(i * 60 + 22, 32, RUNWAY_FAR - 80, state);
    if (!a || !b) continue;
    ctx.fillStyle = '#fff6dd';
    ctx.fillRect(a.x - 3, a.y - 2, Math.max(7, b.x - a.x), Math.max(6, b.y - a.y));
  }

  // Approach lights make the runway read from far away in a small screenshot.
  for (let z = RUNWAY_NEAR - 900; z < RUNWAY_NEAR; z += 170) {
    for (const side of [-1, 1]) {
      const p = project(side * (half + 80), 70, z, state);
      if (!p) continue;
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.5, Math.min(9, 6 * p.scale)), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawRings(ctx, state) {
  RING_GATES.forEach((gate, index) => {
    if (index < state.ringsPassed) return;
    const center = project(gate.x, gate.y, gate.z, state);
    if (!center || center.x < -400 || center.x > CANVAS_W + 400) return;
    const rx = gate.radius * center.scale;
    const ry = rx * 0.82;
    const active = index === state.ringsPassed;
    ctx.save();
    ctx.strokeStyle = active ? '#8ffbff' : 'rgba(255,205,130,0.68)';
    ctx.lineWidth = Math.max(3, rx * 0.055);
    ctx.shadowBlur = active ? 28 : 12;
    ctx.shadowColor = active ? '#5cf0ff' : '#ffc46b';
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = active ? 'rgba(180,255,255,0.55)' : 'rgba(255,230,190,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(center.x, center.y + ry * 0.14, rx * 0.96, ry * 0.9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = active ? '#d9feff' : '#ffe1ad';
    ctx.font = `700 ${Math.max(16, Math.min(54, rx * 0.3))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(gate.label, center.x, center.y - ry - 16);
    ctx.restore();
  });
}

export function drawWorld(ctx, state) {
  drawSky(ctx, state);
  ctx.fillStyle = '#1b2f3d';
  ctx.fillRect(0, HORIZON_Y + 165, CANVAS_W, CANVAS_H - HORIZON_Y - 165);
  drawTerrain(ctx, state);
  drawRunway(ctx, state);
  drawRings(ctx, state);
}
