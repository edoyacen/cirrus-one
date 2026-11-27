// One job: boot the canvas, own the frame loop and compose the four render layers.
import { createControls } from './controls.js';
import { createFlightState, applyScreenshotState, updateFlight } from './mission-rules.js';
import { drawWorld } from './world-renderer.js';
import { drawAircraft, drawCockpitConsole } from './aircraft-renderer.js';
import { drawHud, drawOverlay } from './hud.js';

const canvas = document.getElementById('flight-canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const controls = createControls(canvas);
const state = createFlightState();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

if (shot) applyScreenshotState(state, shot);

let lastTime = performance.now();
let frozen = Boolean(shot);

function renderFrame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!frozen) updateFlight(state, controls.read(), dt);

  drawWorld(ctx, state);
  drawAircraft(ctx, state);
  drawCockpitConsole(ctx, state);
  drawHud(ctx, state);
  drawOverlay(ctx, state);

  if (!frozen) requestAnimationFrame(renderFrame);
}

renderFrame(performance.now());
