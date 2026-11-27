// The world the turkey runs through: obstacle and corn spawning, movement,
// collision tests, and the drawing of every obstacle (fences, hay, ovens,
// flying carving knives, rolling pins, mud, crates and feed sacks).

import { VIEW, OBSTACLES, STAGE_OBSTACLES, STAGES, PALETTE } from './config.js';

export function stageAt(distanceMeters) {
  for (const s of STAGES) if (distanceMeters < s.to) return s;
  return STAGES[STAGES.length - 1];
}

export function createWorld(rng) {
  return {
    obstacles: [],
    corn: [],
    nextSpawnX: 900,
    rng,
    reset() { this.obstacles.length = 0; this.corn.length = 0; this.nextSpawnX = 900; },
  };
}

function spawnObstacle(world, distanceMeters) {
  const stage = stageAt(distanceMeters);
  const stageIndex = STAGES.indexOf(stage);
  const kinds = STAGE_OBSTACLES[stageIndex];
  const kind = kinds[Math.floor(world.rng() * kinds.length)];
  const def = OBSTACLES[kind];
  const y = def.fly ? VIEW.groundY - def.flyY - def.h : VIEW.groundY - def.h;
  world.obstacles.push({
    kind, x: VIEW.width + 60, y, w: def.w, h: def.h,
    fly: def.fly, slow: def.slow === true, hit: false, bobPhase: world.rng() * 6.28,
  });
}

function spawnCorn(world) {
  const y = VIEW.groundY - 70 - world.rng() * 130;
  world.corn.push({ x: VIEW.width + 60, y, taken: false, spin: world.rng() * 6.28 });
}

export function stepWorld(world, scroll, distanceMeters, rng) {
  world.nextSpawnX -= scroll;
  if (world.nextSpawnX <= 0) {
    spawnObstacle(world, distanceMeters);
    if (rng() < 0.42) spawnCorn(world);
    const density = Math.max(300, 560 - distanceMeters * 0.09);
    world.nextSpawnX = density + rng() * 260;
  }
  for (const o of world.obstacles) {
    o.x -= scroll + (o.fly ? 1.6 : 0);
    o.bobPhase += 0.08;
  }
  for (const c of world.corn) { c.x -= scroll; c.spin += 0.06; }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  world.corn = world.corn.filter((c) => c.x > -60 && !c.taken);
}

export function obstacleBox(o) {
  const bob = o.fly ? Math.sin(o.bobPhase) * 6 : 0;
  return { x: o.x + 6, y: o.y + bob + 4, w: o.w - 12, h: o.h - 8 };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// --- obstacle art -----------------------------------------------------------

function drawFence(ctx, o) {
  ctx.fillStyle = '#9a6a3d';
  ctx.fillRect(o.x + 4, o.y + 18, o.w - 8, 10);
  ctx.fillRect(o.x + 4, o.y + 48, o.w - 8, 10);
  ctx.fillStyle = '#b07f49';
  for (let i = 0; i < 3; i++) {
    const px = o.x + 6 + i * (o.w / 3);
    ctx.fillRect(px, o.y, 11, o.h);
    ctx.beginPath(); ctx.moveTo(px, o.y); ctx.lineTo(px + 5.5, o.y - 9); ctx.lineTo(px + 11, o.y); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(58,36,21,0.35)';
  ctx.fillRect(o.x + 4, o.y + o.h - 8, o.w - 8, 8);
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#e8c66a';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#c9a13b'; ctx.lineWidth = 3;
  for (const r of [0.75, 0.5, 0.28]) {
    ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, (o.w / 2) * r, (o.h / 2) * r, 0, 0, 6.29); ctx.stroke();
  }
  ctx.strokeStyle = '#a87f2c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(o.x + 8, o.y + 10); ctx.lineTo(o.x + o.w - 14, o.y + o.h - 8); ctx.stroke();
}

function drawOven(ctx, o, frame) {
  // Body with a glowing door — the turkey's worst nightmare.
  ctx.fillStyle = PALETTE.metalDark;
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = PALETTE.metal;
  ctx.fillRect(o.x + 5, o.y + 5, o.w - 10, o.h - 10);
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(o.x + 16, o.y + 34, o.w - 32, o.h - 58);
  const glow = 0.55 + Math.sin(frame * 0.3) * 0.2;
  ctx.fillStyle = `rgba(255,${Math.floor(120 + glow * 60)},40,${glow})`;
  ctx.fillRect(o.x + 20, o.y + 38, o.w - 40, o.h - 66);
  ctx.fillStyle = '#ffb36b';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h - 34, 16, 9, 0, 0, 6.29); ctx.fill();
  // Knobs, handle and a warning sign.
  ctx.fillStyle = '#2e2e33';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(o.x + 24 + i * 24, o.y + 18, 6, 0, 6.29); ctx.fill(); }
  ctx.fillRect(o.x + 14, o.y + 27, o.w - 28, 6);
  ctx.fillStyle = PALETTE.rust;
  ctx.fillRect(o.x + o.w - 34, o.y - 20, 30, 20);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOT!', o.x + o.w - 19, o.y - 5);
  ctx.fillStyle = '#2e2e33';
  ctx.fillRect(o.x + 10, o.y + o.h - 6, 14, 8); ctx.fillRect(o.x + o.w - 24, o.y + o.h - 6, 14, 8);
}

function drawKnife(ctx, o) {
  const bob = Math.sin(o.bobPhase) * 6;
  const y = o.y + bob;
  ctx.save();
  ctx.translate(o.x + o.w / 2, y + o.h / 2);
  ctx.rotate(Math.sin(o.bobPhase * 1.7) * 0.12);
  // Blade pointing left, toward the turkey.
  ctx.fillStyle = PALETTE.metal;
  ctx.beginPath();
  ctx.moveTo(-o.w / 2, 0); ctx.quadraticCurveTo(-o.w / 4, -13, 8, -9);
  ctx.lineTo(8, 9); ctx.quadraticCurveTo(-o.w / 4, 12, -o.w / 2, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eef1f6';
  ctx.beginPath(); ctx.moveTo(-o.w / 2 + 4, 0); ctx.quadraticCurveTo(-o.w / 4, -9, 6, -6); ctx.lineTo(6, -1); ctx.closePath(); ctx.fill();
  // Handle.
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(8, -6, 34, 12);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(8, -6, 5, 12);
  ctx.restore();
  // Motion streaks.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(o.x + o.w + 6, y + 6 + i * 9); ctx.lineTo(o.x + o.w + 34, y + 6 + i * 9); ctx.stroke();
  }
}

function drawPin(ctx, o) {
  const bob = Math.sin(o.bobPhase) * 6;
  const y = o.y + bob;
  ctx.fillStyle = '#d9a868';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, y + o.h / 2, o.w / 2 - 16, o.h / 2, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(o.x + 18, y + 4, o.w - 36, o.h - 8);
  ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, y + o.h / 2, o.w / 2 - 16, o.h / 2, 0, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#b07f49';
  ctx.beginPath(); ctx.ellipse(o.x + 14, y + o.h / 2, 9, 6, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(o.x + o.w - 14, y + o.h / 2, 9, 6, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(122,74,34,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(o.x + 30, y + 6); ctx.lineTo(o.x + o.w - 30, y + 6); ctx.stroke();
}

function drawMud(ctx, o) {
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h - 6, o.w / 2, 15, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5d3d22';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 - 18, o.y + o.h - 9, o.w / 3, 9, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,243,220,0.35)';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 + 20, o.y + o.h - 11, 22, 4, -0.2, 0, 6.29); ctx.fill();
}

function drawCrate(ctx, o) {
  ctx.fillStyle = '#b07f49';
  ctx.fillRect(o.x, o.y + o.h * 0.45, o.w, o.h * 0.55);
  ctx.fillRect(o.x + 8, o.y, o.w - 16, o.h * 0.5);
  ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 3;
  ctx.strokeRect(o.x + 2, o.y + o.h * 0.45 + 2, o.w - 4, o.h * 0.55 - 4);
  ctx.strokeRect(o.x + 10, o.y + 2, o.w - 20, o.h * 0.5 - 4);
  ctx.beginPath(); ctx.moveTo(o.x + 2, o.y + o.h * 0.45 + 2); ctx.lineTo(o.x + o.w - 2, o.y + o.h - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(o.x + o.w - 2, o.y + o.h * 0.45 + 2); ctx.lineTo(o.x + 2, o.y + o.h - 2); ctx.stroke();
}

function drawSack(ctx, o) {
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h - 26, o.w / 2, 28, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(o.x + o.w / 2 - 10, o.y, 20, 14);
  ctx.fillStyle = '#a87f2c';
  ctx.fillRect(o.x + o.w / 2 - 12, o.y + 12, 24, 5);
  ctx.fillStyle = '#7a5a22';
  ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('FEED', o.x + o.w / 2, o.y + o.h - 20);
}

export function drawObstacles(ctx, world, frame) {
  for (const o of world.obstacles) {
    switch (o.kind) {
      case 'fence': drawFence(ctx, o); break;
      case 'hay': drawHay(ctx, o); break;
      case 'oven': drawOven(ctx, o, frame); break;
      case 'knife': drawKnife(ctx, o); break;
      case 'pin': drawPin(ctx, o); break;
      case 'mud': drawMud(ctx, o); break;
      case 'crate': drawCrate(ctx, o); break;
      case 'sack': drawSack(ctx, o); break;
    }
  }
}

export function drawCorn(ctx, world) {
  for (const c of world.corn) {
    ctx.save();
    ctx.translate(c.x, c.y); ctx.rotate(Math.sin(c.spin) * 0.25);
    // Cob with kernel rows and husk leaves.
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 20, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e0a92e';
    for (let r = -3; r <= 3; r++) for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.arc(k * 6, r * 5.5, 2.2, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = PALETTE.olive;
    ctx.beginPath(); ctx.moveTo(-9, 12); ctx.quadraticCurveTo(-20, 26, -6, 28); ctx.quadraticCurveTo(-2, 18, -9, 12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, 12); ctx.quadraticCurveTo(20, 26, 6, 28); ctx.quadraticCurveTo(2, 18, 9, 12); ctx.fill();
    ctx.restore();
  }
}
