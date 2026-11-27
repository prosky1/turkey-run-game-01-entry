// Deterministic screenshot scenes for Gobble Run. When the page URL carries
// ?shot=title|play|kitchen|end&seed=N the game skips its loop and renders
// one frozen, well-composed frame — exactly what screenshots/ are taken
// from. A seeded PRNG keeps every capture reproducible.

import { VIEW } from './config.js';
import { createTurkey, TURKEY_X, TURKEY_H } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createWorld } from './world.js';
import { createScenery } from './render.js';

// Mulberry32: small deterministic PRNG.
export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseShotParams(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(params.get('seed') ?? '7', 10);
  return { shot, seed: Number.isFinite(seed) ? seed : 7 };
}

// Build a frozen game state for one named shot.
export function buildShotState(name, seed) {
  const rng = seededRng(seed);
  const turkey = createTurkey();
  const farmer = createFarmer();
  const world = createWorld(rng);
  const scenery = createScenery(rng);
  scenery.hillOffset = 420; scenery.midOffset = 980; scenery.groundOffset = 1500;

  const base = {
    turkey, farmer, world, scenery,
    score: 0, distance: 0, feathers: 3, cornEaten: 0, burst: 0,
    frame: 240, banner: null, caughtReason: 'gap', rng,
  };

  if (name === 'play') {
    // Cover shot: turkey mid-flap over a fence, farmer close behind,
    // an oven ahead, a carving knife flying in, corn to grab.
    turkey.y = VIEW.groundY - TURKEY_H - 150;
    turkey.grounded = false; turkey.canFlap = false; turkey.runPhase = 3.1;
    farmer.gap = 38; farmer.runPhase = 2.2;
    base.score = 1840; base.distance = 512; base.cornEaten = 6; base.burst = 60;
    world.obstacles.push(
      { kind: 'fence', x: TURKEY_X + 30, y: VIEW.groundY - 92, w: 64, h: 92, fly: false, slow: false, hit: false, bobPhase: 0 },
      { kind: 'oven', x: 880, y: VIEW.groundY - 128, w: 118, h: 128, fly: false, slow: false, hit: false, bobPhase: 0 },
      { kind: 'knife', x: 1010, y: VIEW.groundY - 150 - 30, w: 92, h: 30, fly: true, slow: false, hit: false, bobPhase: 1.2 },
      { kind: 'hay', x: 1140, y: VIEW.groundY - 72, w: 96, h: 72, fly: false, slow: false, hit: false, bobPhase: 0 },
    );
    world.corn.push({ x: 700, y: VIEW.groundY - 170, taken: false, spin: 1.1 });
    world.corn.push({ x: 770, y: VIEW.groundY - 120, taken: false, spin: 2.4 });
  }

  if (name === 'kitchen') {
    // Final stage: ducking under a rolling pin, oven glowing, gate near.
    turkey.ducking = true; turkey.runPhase = 5.4;
    farmer.gap = 55; farmer.runPhase = 0.8;
    base.score = 5120; base.distance = 2075; base.cornEaten = 14; base.feathers = 2;
    world.obstacles.push(
      { kind: 'pin', x: TURKEY_X + 40, y: VIEW.groundY - 168 - 34, w: 120, h: 34, fly: true, slow: false, hit: false, bobPhase: 0.6 },
      { kind: 'oven', x: 760, y: VIEW.groundY - 128, w: 118, h: 128, fly: false, slow: false, hit: false, bobPhase: 0 },
      { kind: 'knife', x: 960, y: VIEW.groundY - 150 - 30, w: 92, h: 30, fly: true, slow: false, hit: false, bobPhase: 2.0 },
      { kind: 'crate', x: 1120, y: VIEW.groundY - 84, w: 84, h: 84, fly: false, slow: false, hit: false, bobPhase: 0 },
    );
    world.corn.push({ x: 620, y: VIEW.groundY - 90, taken: false, spin: 0.4 });
  }

  if (name === 'end') {
    base.score = 6480; base.distance = 2400; base.cornEaten = 18; base.feathers = 2;
    turkey.runPhase = 1.0;
    farmer.gap = 70;
  }

  return base;
}
