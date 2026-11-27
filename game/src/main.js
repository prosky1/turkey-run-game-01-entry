// Gobble Run — The Great Thanksgiving Escape.
// Boot, the fixed-step game loop and the state machine (title → running →
// caught / escaped). The turkey auto-runs right; the player jumps, flaps
// and ducks. The farmer's gap drains over time — corn buys it back. Reach
// the forest gate at 2400 m to escape Thanksgiving dinner.

import { VIEW, RUN } from './config.js';
import { createInput } from './input.js';
import { createTurkey, stepTurkey, drawTurkey, turkeyBox, TURKEY_X, TURKEY_W, TURKEY_H } from './turkey.js';
import { createFarmer, stepFarmer, drawFarmer, farmerStumblesCloser, farmerFallsBehind } from './farmer.js';
import { createWorld, stepWorld, stageAt, drawObstacles, drawCorn, obstacleBox, boxesOverlap } from './world.js';
import { createScenery, stepScenery, drawBackground, drawForestGate } from './render.js';
import { createParticles } from './particles.js';
import { drawHud, drawTitle, drawEnd, drawPaused } from './hud.js';
import { ensureAudio, sfx } from './audio.js';
import { parseShotParams, buildShotState, seededRng } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = createInput(window);

const shotParams = parseShotParams(window.location.search);
const rng = shotParams ? seededRng(shotParams.seed) : Math.random;

const game = {
  state: 'title', // title | running | paused | caught | escaped
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(rng),
  scenery: createScenery(rng),
  particles: createParticles(),
  score: 0, distance: 0, feathers: RUN.feathers, cornEaten: 0,
  burst: 0, frame: 0, shake: 0, banner: null, caughtReason: 'gap',
  stageIndex: 0, gateX: null, rng,
};

function setStatus(msg) { if (statusEl) statusEl.textContent = msg; }

function resetRun() {
  game.turkey.reset();
  game.farmer.reset();
  game.world.reset();
  game.particles.clear();
  game.score = 0; game.distance = 0; game.feathers = RUN.feathers;
  game.cornEaten = 0; game.burst = 0; game.shake = 0; game.stageIndex = 0;
  game.gateX = null; game.caughtReason = 'gap';
  game.banner = { text: 'FARMYARD — RUN!', timer: 130 };
}

function startRun() {
  ensureAudio();
  resetRun();
  game.state = 'running';
  sfx.gobble();
  setStatus('Running! Reach the forest at 2400 m.');
}

function currentSpeed() {
  let speed = RUN.startSpeed + game.distance * RUN.speedPerMeter;
  if (game.burst > 0) speed += RUN.cornBurstSpeed;
  if (game.turkey.stumble > 0) speed *= 0.45;
  return speed;
}

function handleEvents(events) {
  for (const e of events) {
    if (e === 'jump') sfx.jump();
    else if (e === 'flap') { sfx.flap(); game.particles.featherPuff(TURKEY_X + 30, game.turkey.y + TURKEY_H, 4); }
    else if (e === 'duck') sfx.duck();
    else if (e === 'land') game.particles.dust(TURKEY_X + 40, VIEW.groundY - 4);
    else if (e === 'caught') endRun(false, 'gap');
  }
}

function endRun(escaped, reason) {
  if (game.state !== 'running') return;
  game.state = escaped ? 'escaped' : 'caught';
  game.caughtReason = reason;
  if (escaped) {
    game.score += 1000 + game.feathers * 250;
    sfx.escaped();
    game.particles.confetti(TURKEY_X + 60, VIEW.groundY - 160);
    setStatus('Escaped! Press R to run again.');
  } else {
    sfx.caught();
    game.shake = 14;
    setStatus('Caught! Press R to try again.');
  }
}

function stepRunning() {
  const events = [];
  game.frame++;
  const speed = currentSpeed();
  game.distance += speed * RUN.metersPerPixel;
  game.score += speed * 0.12;
  if (game.burst > 0) game.burst--;
  if (game.shake > 0) game.shake--;
  if (game.banner) { game.banner.timer--; if (game.banner.timer <= 0) game.banner = null; }

  stepTurkey(game.turkey, input, events);
  stepFarmer(game.farmer, game.distance, events);
  stepWorld(game.world, speed, game.distance, rng);
  stepScenery(game.scenery, speed);

  // Stage changes announce themselves.
  const stage = stageAt(game.distance);
  const idx = [0, 1, 2, 3].find((i) => stageAt(game.distance).from === [0, 600, 1200, 1800][i]);
  if (idx !== game.stageIndex) {
    game.stageIndex = idx;
    game.banner = { text: `${stage.name}!`, timer: 130 };
    sfx.stage();
  }

  // The forest gate scrolls in for the last stretch.
  const remaining = RUN.escapeMeters - game.distance;
  if (remaining < 60) game.gateX = VIEW.width - (60 - remaining) * 14;
  if (game.distance >= RUN.escapeMeters) { endRun(true); handleEvents(events); return; }

  // Ambient particles.
  if (game.turkey.grounded && game.frame % 4 === 0) game.particles.dust(TURKEY_X + 30, VIEW.groundY - 4);
  if (game.frame % 26 === 0) game.particles.leaf(VIEW.width + 20, 60 + rng() * 220, -speed * 0.6);
  for (const o of game.world.obstacles) if (o.kind === 'oven' && rng() < 0.5) game.particles.flame(o.x + o.w / 2, o.y + 6);
  game.particles.step(speed);

  // Collisions.
  const box = turkeyBox(game.turkey);
  for (const o of game.world.obstacles) {
    if (o.hit || !boxesOverlap(box, obstacleBox(o))) continue;
    o.hit = true;
    if (o.slow) {
      game.turkey.stumble = Math.max(game.turkey.stumble, 40);
      farmerStumblesCloser(game.farmer);
      game.particles.dust(TURKEY_X + 50, VIEW.groundY - 8);
      sfx.hit();
    } else if (game.turkey.invulnerable <= 0) {
      game.feathers--;
      game.turkey.stumble = RUN.stumbleFrames;
      game.turkey.invulnerable = RUN.invulnerableFrames;
      farmerStumblesCloser(game.farmer);
      game.shake = 10;
      game.particles.featherPuff(TURKEY_X + 50, game.turkey.y + 50, 12);
      sfx.hit();
      sfx.gobble();
      if (game.feathers <= 0) { endRun(false, 'feathers'); break; }
    }
  }
  for (const c of game.world.corn) {
    if (c.taken) continue;
    if (boxesOverlap(box, { x: c.x - 14, y: c.y - 22, w: 28, h: 44 })) {
      c.taken = true;
      game.cornEaten++;
      game.score += 150;
      game.burst = RUN.cornBurstFrames;
      farmerFallsBehind(game.farmer);
      game.particles.sparkle(c.x, c.y);
      sfx.corn();
    }
  }

  handleEvents(events);
}

function drawScene(g) {
  const stage = stageAt(g.distance);
  const stageIndex = stage.from === 0 ? 0 : stage.from === 600 ? 1 : stage.from === 1200 ? 2 : 3;
  ctx.save();
  if (g.shake > 0) ctx.translate((rng() - 0.5) * g.shake, (rng() - 0.5) * g.shake);
  drawBackground(ctx, g.scenery, stage, stageIndex);
  if (g.gateX !== null && g.gateX !== undefined) drawForestGate(ctx, g.gateX, g.frame);
  drawCorn(ctx, g.world);
  drawObstacles(ctx, g.world, g.frame);
  drawFarmer(ctx, g.farmer);
  drawTurkey(ctx, g.turkey, { scared: g.farmer.gap < 26 });
  g.particles.draw(ctx);
  ctx.restore();
  drawHud(ctx, { ...g, stage });
}

function draw() {
  const stage = stageAt(game.distance);
  const stageIndex = game.stageIndex;
  if (game.state === 'title') {
    drawTitle(ctx, game.frame, game.scenery, stage, stageIndex, drawBackground);
  } else if (game.state === 'caught' || game.state === 'escaped') {
    drawEnd(ctx, game, game.state === 'escaped', drawBackground, game.scenery, stage, stageIndex);
    if (game.state === 'escaped') game.particles.draw(ctx);
  } else {
    drawScene(game);
    if (game.state === 'paused') drawPaused(ctx);
  }
}

function frameLoop() {
  game.frame++;
  if (game.state === 'title') {
    stepScenery(game.scenery, 1.2);
    if (game.frame % 30 === 0) game.particles.leaf(VIEW.width + 20, 60 + rng() * 200, -1);
    game.particles.step(1.2);
    if (input.wasPressed('jump') || input.wasPressed('confirm')) startRun();
  } else if (game.state === 'running') {
    stepRunning();
    if (input.wasPressed('pause')) { game.state = 'paused'; setStatus('Paused — P to resume.'); }
  } else if (game.state === 'paused') {
    if (input.wasPressed('pause')) { game.state = 'running'; setStatus('Running!'); }
  } else if (game.state === 'caught' || game.state === 'escaped') {
    game.particles.step(0);
    if (game.state === 'escaped' && game.frame % 40 === 0) game.particles.confetti(VIEW.width / 2, 200);
    if (input.wasPressed('restart') || input.wasPressed('jump') || input.wasPressed('confirm')) startRun();
  }
  if (input.wasPressed('restart') && game.state === 'running') startRun();
  draw();
  input.endFrame();
  requestAnimationFrame(frameLoop);
}

// --- screenshot mode: one frozen frame, no loop -----------------------------
function renderShot() {
  const { shot, seed } = shotParams;
  const g = buildShotState(shot, seed);
  g.particles = createParticles();
  g.shake = 0;
  g.gateX = shot === 'end' ? 760 : null;
  const stage = stageAt(g.distance);
  const stageIndex = stage.from === 0 ? 0 : stage.from === 600 ? 1 : stage.from === 1200 ? 2 : 3;
  g.stageIndex = stageIndex;
  g.stage = stage;

  if (shot === 'title') {
    drawTitle(ctx, 240, g.scenery, stage, stageIndex, drawBackground);
  } else if (shot === 'end') {
    drawEnd(ctx, g, true, drawBackground, g.scenery, stage, stageIndex);
    g.particles.confetti(640, 260);
    g.particles.confetti(300, 180);
    g.particles.step(0);
    g.particles.draw(ctx);
  } else {
    // play / kitchen: freeze a few particle frames for life.
    g.particles.dust(TURKEY_X + 30, VIEW.groundY - 4);
    g.particles.leaf(900, 120, -2);
    g.particles.leaf(500, 80, -2);
    g.particles.sparkle(700, VIEW.groundY - 170);
    g.particles.step(4);
    drawScene(g);
  }
  setStatus(`Screenshot scene: ${shot} (seed ${seed})`);
}

if (shotParams) {
  renderShot();
} else {
  setStatus('Gobble Run — press SPACE to start the escape!');
  requestAnimationFrame(frameLoop);
}
