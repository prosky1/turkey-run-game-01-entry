// Scene rendering for Gobble Run: gradient sky, sun, clouds, two parallax
// hill layers, stage-specific midground props (barns, corn rows, kitchen
// cabinets) and the scrolling ground. Everything is drawn with canvas
// shapes — no image assets. Props repeat on a wide tile so the world can
// scroll forever.

import { VIEW, PALETTE } from './config.js';

const TILE = 1600; // repeat width of the midground prop tile

function wrappedX(x, offset) {
  const m = ((x - offset) % TILE + TILE) % TILE;
  return m - 200;
}

export function createScenery(rng) {
  const clouds = [];
  for (let i = 0; i < 7; i++) clouds.push({ x: rng() * VIEW.width, y: 40 + rng() * 130, s: 0.6 + rng() * 1.1, v: 0.15 + rng() * 0.3 });
  const trees = [];
  for (let i = 0; i < 9; i++) trees.push({ x: rng() * TILE, s: 0.7 + rng() * 0.8, hue: rng() });
  return { clouds, trees, hillOffset: 0, midOffset: 0, groundOffset: 0 };
}

export function stepScenery(scenery, scroll) {
  scenery.hillOffset += scroll * 0.18;
  scenery.midOffset += scroll * 0.45;
  scenery.groundOffset += scroll;
  for (const c of scenery.clouds) {
    c.x -= c.v + scroll * 0.05;
    if (c.x < -180) c.x = VIEW.width + 120;
  }
}

function drawSky(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.groundY);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.groundY);
}

function drawSun(ctx, kitchen) {
  const x = 1080, y = 110;
  ctx.fillStyle = kitchen ? 'rgba(255,220,150,0.5)' : 'rgba(255,200,90,0.35)';
  ctx.beginPath(); ctx.arc(x, y, 78, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.arc(x, y, 52, 0, 6.29); ctx.fill();
}

function drawClouds(ctx, scenery) {
  ctx.fillStyle = 'rgba(255,248,232,0.9)';
  for (const c of scenery.clouds) {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 52 * c.s, 20 * c.s, 0, 0, 6.29);
    ctx.ellipse(c.x + 34 * c.s, c.y + 6 * c.s, 38 * c.s, 16 * c.s, 0, 0, 6.29);
    ctx.ellipse(c.x - 36 * c.s, c.y + 8 * c.s, 34 * c.s, 14 * c.s, 0, 0, 6.29);
    ctx.fill();
  }
}

function drawHills(ctx, scenery, stage) {
  ctx.fillStyle = stage.far;
  ctx.beginPath(); ctx.moveTo(0, VIEW.groundY);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const y = VIEW.groundY - 130 - Math.sin((x + scenery.hillOffset) * 0.004) * 46 - Math.sin((x + scenery.hillOffset) * 0.011) * 18;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, VIEW.groundY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = stage.hill;
  ctx.beginPath(); ctx.moveTo(0, VIEW.groundY);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const y = VIEW.groundY - 56 - Math.sin((x + scenery.midOffset) * 0.006 + 2) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, VIEW.groundY); ctx.closePath(); ctx.fill();
}

function drawTree(ctx, x, groundY, s, hue) {
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(x - 5 * s, groundY - 52 * s, 10 * s, 52 * s);
  const colors = ['#c1442e', '#e07b39', '#f2a03c', '#a0522d'];
  ctx.fillStyle = colors[Math.floor(hue * colors.length) % colors.length];
  ctx.beginPath(); ctx.arc(x, groundY - 84 * s, 40 * s, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 26 * s, groundY - 62 * s, 26 * s, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 26 * s, groundY - 62 * s, 26 * s, 0, 6.29); ctx.fill();
}

function drawBarn(ctx, x, groundY) {
  ctx.fillStyle = '#a63a2c';
  ctx.fillRect(x, groundY - 120, 170, 120);
  ctx.fillStyle = '#7e2a20';
  ctx.beginPath(); ctx.moveTo(x - 14, groundY - 118); ctx.lineTo(x + 85, groundY - 176); ctx.lineTo(x + 184, groundY - 118); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3dc';
  ctx.fillRect(x + 62, groundY - 66, 46, 66);
  ctx.strokeStyle = '#7e2a20'; ctx.lineWidth = 4;
  ctx.strokeRect(x + 62, groundY - 66, 46, 66);
  ctx.beginPath(); ctx.moveTo(x + 62, groundY - 66); ctx.lineTo(x + 108, groundY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 108, groundY - 66); ctx.lineTo(x + 62, groundY); ctx.stroke();
  ctx.fillRect(x + 72, groundY - 150, 26, 26);
  ctx.strokeRect(x + 72, groundY - 150, 26, 26);
}

function drawCornRows(ctx, x, groundY) {
  ctx.strokeStyle = '#7a8b3d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const sx = x + i * 34;
    ctx.beginPath(); ctx.moveTo(sx, groundY); ctx.quadraticCurveTo(sx + 4, groundY - 60, sx + 2, groundY - 108); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 2, groundY - 70); ctx.quadraticCurveTo(sx - 18, groundY - 86, sx - 24, groundY - 104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 3, groundY - 86); ctx.quadraticCurveTo(sx + 22, groundY - 100, sx + 28, groundY - 116); ctx.stroke();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.ellipse(sx + 8, groundY - 62, 5, 10, 0.4, 0, 6.29); ctx.fill();
  }
}

function drawKitchenProps(ctx, x, groundY) {
  // Cabinets, a hanging lamp and a window — the indoor final stage.
  ctx.fillStyle = '#8d5a33';
  ctx.fillRect(x, groundY - 190, 220, 70);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(x + 8, groundY - 182, 96, 54); ctx.fillRect(x + 116, groundY - 182, 96, 54);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x + 94, groundY - 158, 6, 14); ctx.fillRect(x + 122, groundY - 158, 6, 14);
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(x + 250, groundY - 210, 110, 96);
  ctx.strokeStyle = '#8d5a33'; ctx.lineWidth = 6;
  ctx.strokeRect(x + 250, groundY - 210, 110, 96);
  ctx.beginPath(); ctx.moveTo(x + 305, groundY - 210); ctx.lineTo(x + 305, groundY - 114); ctx.stroke();
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.arc(x + 430, groundY - 250, 18, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(x + 428, groundY - 300, 4, 34);
  ctx.beginPath(); ctx.moveTo(x + 404, groundY - 232); ctx.lineTo(x + 456, groundY - 232); ctx.lineTo(x + 440, groundY - 258); ctx.lineTo(x + 420, groundY - 258); ctx.closePath(); ctx.fill();
}

function drawMidground(ctx, scenery, stage, stageIndex) {
  const groundY = VIEW.groundY;
  if (stageIndex === 3) {
    for (const base of [60, 620, 1180]) drawKitchenProps(ctx, wrappedX(base, scenery.midOffset), groundY);
    return;
  }
  for (const t of scenery.trees) drawTree(ctx, wrappedX(t.x, scenery.midOffset), groundY, t.s, t.hue);
  if (stageIndex === 0) drawBarn(ctx, wrappedX(1050, scenery.midOffset), groundY);
  if (stageIndex === 1) for (const base of [80, 520, 960, 1400]) drawCornRows(ctx, wrappedX(base, scenery.midOffset), groundY);
  if (stageIndex === 2) {
    drawBarn(ctx, wrappedX(300, scenery.midOffset), groundY);
    drawBarn(ctx, wrappedX(1150, scenery.midOffset), groundY);
  }
}

function drawGround(ctx, scenery, stage, stageIndex) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 10);
  // Scrolling dashes / tiles so speed reads clearly.
  ctx.fillStyle = stageIndex === 3 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.16)';
  const step = 90;
  const off = scenery.groundOffset % step;
  for (let x = -off; x < VIEW.width; x += step) ctx.fillRect(x, VIEW.groundY + 34, 44, 7);
  for (let x = -off + 45; x < VIEW.width; x += step) ctx.fillRect(x, VIEW.groundY + 78, 30, 6);
  if (stageIndex === 3) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = -off; x < VIEW.width; x += step) ctx.fillRect(x, VIEW.groundY + 10, 3, VIEW.height - VIEW.groundY - 10);
  }
}

export function drawBackground(ctx, scenery, stage, stageIndex) {
  drawSky(ctx, stage);
  if (stageIndex === 3) {
    // Indoors: a plain wall with a wainscot line instead of sky and hills.
    ctx.fillStyle = 'rgba(141,90,51,0.25)';
    ctx.fillRect(0, VIEW.groundY - 120, VIEW.width, 120);
    ctx.fillStyle = '#8d5a33';
    ctx.fillRect(0, VIEW.groundY - 124, VIEW.width, 5);
  } else {
    drawSun(ctx, false);
    drawClouds(ctx, scenery);
    drawHills(ctx, scenery, stage);
  }
  drawMidground(ctx, scenery, stage, stageIndex);
  drawGround(ctx, scenery, stage, stageIndex);
}

// The forest gate at 2400 m: two pines and a "FREEDOM" banner.
export function drawForestGate(ctx, x, frame) {
  const groundY = VIEW.groundY;
  for (const px of [x, x + 190]) {
    ctx.fillStyle = '#5d3d22';
    ctx.fillRect(px - 7, groundY - 70, 14, 70);
    ctx.fillStyle = '#3f6b2f';
    for (let i = 0; i < 3; i++) {
      const w = 84 - i * 20, y = groundY - 70 - i * 52;
      ctx.beginPath(); ctx.moveTo(px - w / 2, y); ctx.lineTo(px + w / 2, y); ctx.lineTo(px, y - 64); ctx.closePath(); ctx.fill();
    }
  }
  const sway = Math.sin(frame * 0.05) * 4;
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(x + 8, groundY - 238 + sway);
  ctx.quadraticCurveTo(x + 95, groundY - 222 + sway, x + 182, groundY - 238 - sway);
  ctx.lineTo(x + 182, groundY - 200 - sway);
  ctx.quadraticCurveTo(x + 95, groundY - 186 + sway, x + 8, groundY - 200 + sway);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.rust;
  ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', x + 95, groundY - 208 + sway);
  ctx.fillStyle = '#2f5226';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(x + 220 + i * 46, groundY - 30 - (i % 2) * 14, 30, 0, 6.29); ctx.fill();
  }
}
