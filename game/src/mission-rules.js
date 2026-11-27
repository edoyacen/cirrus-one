// One job: the rules of the sortie — throttle, turn discipline, gates, fuel, damage and landing.
import {
  RING_GATES, RUNWAY_NEAR, RUNWAY_FAR, RUNWAY_HALF_WIDTH, clamp,
} from './config.js';

export function createFlightState() {
  return {
    x: -40,
    y: 1450,
    z: 900,
    heading: 0.06,
    bank: 0,
    pitch: 0.02,
    speed: 168,
    throttle: 0.72,
    fuel: 0.86,
    damage: 0.08,
    ringsPassed: 0,
    score: 0,
    phase: 'title',
    missionTitle: 'GATE 1 — LINE UP ON THE ISLAND RUNWAY',
    endTitle: '',
    endReason: '',
    time: 0,
  };
}

export function applyScreenshotState(state, shot) {
  if (shot === 'title') {
    state.phase = 'title';
    state.x = -40;
    state.y = 620;
    state.z = 1050;
    state.heading = 0.05;
    state.bank = 0.08;
    return state;
  }
  if (shot === 'ended') {
    state.phase = 'ended';
    state.endTitle = 'MISSION COMPLETE';
    state.endReason = 'All three gates cleared — runway landing logged.';
    state.score = 2480;
    state.ringsPassed = 3;
    return state;
  }
  state.phase = 'play';
  if (shot === 'ring') {
    state.x = 360;
    state.y = 2050;
    state.z = 4200;
    state.heading = -0.09;
    state.bank = -0.24;
    state.pitch = 0.05;
    state.speed = 186;
    state.throttle = 0.83;
    state.fuel = 0.68;
    state.damage = 0.16;
    state.ringsPassed = 1;
    state.missionTitle = 'GATE 2 — THROUGH THE COASTAL RING';
  } else {
    state.x = -220;
    state.y = 620;
    state.z = 1050;
    state.heading = 0.02;
    state.bank = 0.06;
    state.pitch = 0.02;
    state.speed = 168;
    state.throttle = 0.74;
    state.fuel = 0.82;
    state.damage = 0.1;
    state.ringsPassed = 1;
    state.missionTitle = 'FINAL — LINE UP AND LAND';
  }
  return state;
}

export function updateFlight(state, input, dt) {
  state.time += dt;
  if (state.phase === 'title') {
    if (input.start) {
      state.phase = 'play';
      state.missionTitle = 'GATE 1 — LINE UP ON THE ISLAND RUNWAY';
    }
    return;
  }
  if (state.phase === 'ended') {
    if (input.restart) Object.assign(state, createFlightState(), { phase: 'play' });
    return;
  }

  const targetBank = (input.turnRight ? 1 : 0) - (input.turnLeft ? 1 : 0) + input.mouseBank * 0.7;
  state.bank += (clamp(targetBank, -1, 1) - state.bank) * Math.min(1, dt * 4);
  state.heading += state.bank * dt * 0.72;
  state.pitch += ((input.throttleUp ? 0.12 : input.throttleDown ? -0.1 : 0) - state.pitch) * Math.min(1, dt * 2.2);

  const throttleTarget = clamp(state.throttle + (input.throttleUp ? dt * 0.3 : 0) - (input.throttleDown ? dt * 0.3 : 0), 0.18, 1);
  state.throttle += (throttleTarget - state.throttle) * Math.min(1, dt * 3);
  const targetSpeed = 88 + state.throttle * 145 + (input.boost ? 42 : 0);
  state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 1.4);

  const travel = state.speed * dt * 1.9;
  state.x += Math.sin(state.heading) * travel;
  state.z += Math.cos(state.heading) * travel;
  state.y += state.pitch * travel * 0.62 + (state.speed - 140) * dt * 0.5;
  state.y = clamp(state.y, 20, 5200);
  state.fuel = clamp(state.fuel - dt * (0.0018 + state.throttle * 0.0032), 0, 1);
  state.damage = clamp(state.damage + Math.max(0, Math.abs(state.bank) - 0.62) * dt * 0.09 - dt * 0.004, 0, 1);
  state.score += Math.round(dt * (10 + state.speed * 0.05));

  const gate = RING_GATES[state.ringsPassed];
  if (gate && Math.abs(state.z - gate.z) < travel + 80) {
    const dx = state.x - gate.x;
    const dy = state.y - gate.y;
    if (Math.hypot(dx, dy) < gate.radius) {
      state.ringsPassed += 1;
      state.score += 420;
      state.missionTitle = state.ringsPassed === 3
        ? 'FINAL — LINE UP AND LAND ON THE STRIP'
        : `GATE ${state.ringsPassed + 1} — NEXT COASTAL RING`;
    }
  }

  if (state.z > RUNWAY_NEAR && state.z < RUNWAY_FAR && state.y < 260) {
    const aligned = Math.abs(state.x) < RUNWAY_HALF_WIDTH && Math.abs(state.heading) < 0.24;
    state.phase = 'ended';
    if (aligned && state.ringsPassed === 3) {
      state.endTitle = 'MISSION COMPLETE';
      state.endReason = 'All three gates cleared — runway landing logged.';
      state.score += 800;
    } else {
      state.endTitle = 'RUNWAY MISSED';
      state.endReason = state.ringsPassed < 3 ? 'Clear every gate before touchdown.' : 'Line up with the centreline next time.';
    }
  }
  if (state.fuel <= 0 || state.damage >= 1) {
    state.phase = 'ended';
    state.endTitle = state.fuel <= 0 ? 'FUEL EXHAUSTED' : 'AIRFRAME LOST';
    state.endReason = 'Watch the gauges — smooth throttle and gentle turns win sorties.';
  }
}
