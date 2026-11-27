// One job: draw the player's aircraft and its lit cockpit console in chase view.
import { CANVAS_W, CANVAS_H, HUD_CYAN, HUD_AMBER, clamp } from './config.js';

export function drawAircraft(ctx, state) {
  const cx = CANVAS_W / 2;
  const cy = 452 + state.pitch * 70;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-state.bank * 0.32);

  // Ground shadow reads as altitude and separation from the terrain.
  ctx.save();
  ctx.translate(-state.bank * 120, 120);
  ctx.fillStyle = 'rgba(6,18,26,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 148, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Engine glow sits behind the twin nozzles.
  const flame = ctx.createRadialGradient(0, 42, 2, 0, 42, 66);
  flame.addColorStop(0, 'rgba(150,245,255,0.95)');
  flame.addColorStop(0.45, 'rgba(72,170,255,0.45)');
  flame.addColorStop(1, 'rgba(30,90,200,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(0, 46, 62, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swept main wings with panel lines and wingtip lights.
  const wing = ctx.createLinearGradient(0, -60, 0, 90);
  wing.addColorStop(0, '#e7f2f4');
  wing.addColorStop(0.5, '#9fb8c5');
  wing.addColorStop(1, '#466072');
  ctx.fillStyle = wing;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 16, -30);
    ctx.lineTo(side * 196, 46);
    ctx.lineTo(side * 182, 76);
    ctx.lineTo(side * 18, 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,32,48,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = side < 0 ? '#ff7568' : '#7dffc4';
    ctx.beginPath();
    ctx.arc(side * 192, 56, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = wing;
  }

  // Twin canted tails and the central spine.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 24, -12);
    ctx.lineTo(side * 92, -122);
    ctx.lineTo(side * 108, -116);
    ctx.lineTo(side * 52, -6);
    ctx.closePath();
    ctx.fillStyle = '#b7cdd8';
    ctx.fill();
    ctx.strokeStyle = '#3b5869';
    ctx.stroke();
  }

  const body = ctx.createLinearGradient(-42, 0, 42, 0);
  body.addColorStop(0, '#6f8b9b');
  body.addColorStop(0.35, '#f2fbff');
  body.addColorStop(0.7, '#c3d9e2');
  body.addColorStop(1, '#547184');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -146);
  ctx.quadraticCurveTo(40, -112, 34, -22);
  ctx.lineTo(30, 62);
  ctx.quadraticCurveTo(0, 82, -30, 62);
  ctx.lineTo(-34, -22);
  ctx.quadraticCurveTo(-40, -112, 0, -146);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e4b5c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Canopy glass with a bright reflection stripe.
  const glass = ctx.createLinearGradient(-24, -108, 24, -30);
  glass.addColorStop(0, '#123047');
  glass.addColorStop(0.5, '#2f8ba5');
  glass.addColorStop(1, '#0d2537');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -122);
  ctx.quadraticCurveTo(26, -96, 21, -48);
  ctx.lineTo(-21, -48);
  ctx.quadraticCurveTo(-26, -96, 0, -122);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,245,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -92);
  ctx.lineTo(8, -62);
  ctx.stroke();

  // Nose art: an original cirrus spiral, no commercial markings.
  ctx.strokeStyle = '#ffc46b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -22, 11, 0.4, Math.PI * 1.7);
  ctx.stroke();

  ctx.restore();
}

export function drawCockpitConsole(ctx, state) {
  const top = CANVAS_H - 122;
  const panel = ctx.createLinearGradient(0, top, 0, CANVAS_H);
  panel.addColorStop(0, 'rgba(9,25,38,0.94)');
  panel.addColorStop(1, 'rgba(4,11,20,0.98)');
  ctx.fillStyle = panel;
  ctx.fillRect(0, top, CANVAS_W, 122);
  ctx.strokeStyle = HUD_CYAN;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.lineTo(CANVAS_W, top);
  ctx.stroke();

  // Artificial horizon: the centre instrument of the console.
  const hx = 640;
  const hy = CANVAS_H - 58;
  ctx.save();
  ctx.beginPath();
  ctx.arc(hx, hy, 52, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#1b4d70';
  ctx.fillRect(hx - 52, hy - 52, 104, 52);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(hx - 52, hy, 104, 52);
  ctx.strokeStyle = '#e9f8ff';
  ctx.lineWidth = 2;
  const lift = state.pitch * 120;
  ctx.beginPath();
  ctx.moveTo(hx - 52, hy + lift);
  ctx.lineTo(hx + 52, hy + lift);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = HUD_CYAN;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hx, hy, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = HUD_AMBER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 18, hy);
  ctx.lineTo(hx - 5, hy);
  ctx.moveTo(hx + 5, hy);
  ctx.lineTo(hx + 18, hy);
  ctx.stroke();

  // Lit side gauges: fuel, damage, throttle.
  const gauges = [
    { x: 250, label: 'FUEL', value: state.fuel, color: HUD_AMBER },
    { x: 1030, label: 'HULL', value: 1 - state.damage, color: HUD_CYAN },
    { x: 410, label: 'POWER', value: state.throttle, color: HUD_AMBER },
    { x: 870, label: 'G-LOAD', value: clamp(1 - Math.abs(state.bank) * 0.55, 0, 1), color: HUD_CYAN },
  ];
  gauges.forEach((g) => {
    ctx.strokeStyle = 'rgba(127,244,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(g.x, CANVAS_H - 58, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = g.color;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(g.x, CANVAS_H - 58, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(g.value, 0.02, 1));
    ctx.stroke();
    ctx.fillStyle = '#dff8ff';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.label, g.x, CANVAS_H - 88);
  });
}
