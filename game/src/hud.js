// Heads-up display and full screens for Gobble Run: score, distance to the
// forest, feather lives, the FARMER GAP meter, stage banners, the title
// screen, and the caught / escaped end screens with restart prompts.

import { VIEW, CHASE, PALETTE, RUN } from './config.js';
import { drawTurkey, createTurkey } from './turkey.js';

const FONT = 'system-ui, "Segoe UI", sans-serif';

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function shadowText(ctx, str, x, y, size, color, align = 'center') {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = 'rgba(58,36,21,0.82)';
  ctx.fillText(str, x + 4, y + 5);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, r = 16) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(58,36,21,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,220,0.35)'; ctx.lineWidth = 2; ctx.stroke();
}

function featherIcon(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.5);
  ctx.fillStyle = alive ? PALETTE.burntOrange : 'rgba(120,100,80,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 20, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = alive ? PALETTE.gold : 'rgba(120,100,80,0.3)';
  ctx.beginPath(); ctx.ellipse(0, -13, 5, 7, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = alive ? PALETTE.soil : 'rgba(90,70,50,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 20); ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, game) {
  const { score, distance, feathers, farmer, stage, frame } = game;
  const remaining = Math.max(0, Math.round(RUN.escapeMeters - distance));

  panel(ctx, 18, 14, 560, 86);
  text(ctx, `SCORE ${Math.floor(score)}`, 36, 52, 30, PALETTE.cream);
  text(ctx, `FOREST ${remaining} m`, 36, 86, 22, PALETTE.gold);
  text(ctx, stage.name, 560, 52, 22, PALETTE.cream, 'right');
  for (let i = 0; i < RUN.feathers; i++) featherIcon(ctx, 486 + i * 34, 78, i < feathers);

  // Farmer gap meter.
  const gx = 18, gy = 112, gw = 420, gh = 30;
  panel(ctx, gx - 8, gy - 8, gw + 16, gh + 40, 12);
  text(ctx, 'FARMER GAP', gx + 2, gy + 16, 17, PALETTE.cream);
  const danger = farmer.gap < CHASE.warningGap;
  if (danger && Math.floor(frame / 12) % 2 === 0) {
    text(ctx, 'FARMER!', gx + gw - 4, gy + 16, 19, '#ff6b4a', 'right');
  }
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.roundRect(gx, gy + 22, gw, 14, 7); ctx.fill();
  const gapColor = danger ? '#ff5a3c' : farmer.gap < 55 ? PALETTE.gold : '#8fc24a';
  ctx.fillStyle = gapColor;
  ctx.beginPath(); ctx.roundRect(gx, gy + 22, Math.max(10, (gw * farmer.gap) / 100), 14, 7); ctx.fill();

  if (game.burst > 0) {
    shadowText(ctx, 'CORN POWER!', VIEW.width / 2, 196, 34, PALETTE.gold);
  }
  if (game.banner && game.banner.timer > 0) {
    const a = Math.min(1, game.banner.timer / 30);
    ctx.globalAlpha = a;
    shadowText(ctx, game.banner.text, VIEW.width / 2, 210, 54, PALETTE.cream);
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, frame, scenery, stage, stageIndex, drawBackgroundFn) {
  drawBackgroundFn(ctx, scenery, stage, stageIndex);
  // Hero turkey, big and proud.
  const hero = createTurkey();
  hero.runPhase = frame * 0.14;
  hero.blink = (frame + 100) % 240;
  drawTurkey(ctx, hero, { hero: true, x: 235, y: VIEW.groundY + 6 });

  shadowText(ctx, 'GOBBLE RUN', VIEW.width / 2, 150, 104, PALETTE.rust);
  shadowText(ctx, 'The Great Thanksgiving Escape', VIEW.width / 2, 208, 40, PALETTE.soil);
  text(ctx, 'The farmer wants YOU for dinner. Run 2400 m to the forest — do not get caught!', VIEW.width / 2, 258, 24, PALETTE.ink, 'center', '600');

  panel(ctx, 500, 440, 700, 158, 18);
  text(ctx, 'SPACE / CLICK — jump, press again to FLAP', 850, 482, 24, PALETTE.cream, 'center');
  text(ctx, 'S / ↓ — duck under knives & rolling pins', 850, 518, 24, PALETTE.cream, 'center');
  text(ctx, 'Grab corn to outrun the farmer • P pause • R restart', 850, 554, 24, PALETTE.gold, 'center');

  const pulse = 1 + Math.sin(frame * 0.08) * 0.05;
  ctx.save();
  ctx.translate(VIEW.width / 2, 676); ctx.scale(pulse, pulse);
  ctx.beginPath(); ctx.roundRect(-150, -30, 300, 58, 29);
  ctx.fillStyle = PALETTE.rust; ctx.fill();
  ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '▶ START RUN', 0, 9, 30, '#fff', 'center');
  ctx.restore();
}

function statLine(ctx, label, value, y) {
  text(ctx, label, VIEW.width / 2 - 170, y, 26, PALETTE.cream, 'left');
  text(ctx, value, VIEW.width / 2 + 170, y, 26, PALETTE.gold, 'right');
}

export function drawEnd(ctx, game, escaped, drawBackgroundFn, scenery, stage, stageIndex) {
  drawBackgroundFn(ctx, scenery, stage, stageIndex);
  ctx.fillStyle = escaped ? 'rgba(63,107,47,0.25)' : 'rgba(58,36,21,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  if (escaped) {
    shadowText(ctx, 'ESCAPED!', VIEW.width / 2, 170, 96, '#8fc24a');
    text(ctx, 'The turkey reached the forest. Thanksgiving is cancelled!', VIEW.width / 2, 224, 27, PALETTE.cream, 'center', '600');
  } else {
    shadowText(ctx, 'CAUGHT!', VIEW.width / 2, 170, 96, '#ff6b4a');
    text(ctx, game.caughtReason === 'feathers' ? 'Out of feathers — straight into the roasting pan.' : 'The farmer\'s net got you. Dinner is served!', VIEW.width / 2, 224, 27, PALETTE.cream, 'center', '600');
  }

  panel(ctx, VIEW.width / 2 - 250, 260, 500, 200, 18);
  statLine(ctx, 'SCORE', `${Math.floor(game.score)}`, 316);
  statLine(ctx, 'DISTANCE', `${Math.round(game.distance)} m`, 362);
  statLine(ctx, 'CORN EATEN', `${game.cornEaten}`, 408);
  statLine(ctx, 'FEATHERS LEFT', `${game.feathers}`, 454);

  ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 170, 500, 340, 62, 31);
  ctx.fillStyle = PALETTE.rust; ctx.fill();
  ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '↻ RUN AGAIN (R)', VIEW.width / 2, 541, 28, '#fff', 'center');
  text(ctx, 'or press SPACE', VIEW.width / 2, 596, 20, PALETTE.cream, 'center', '600');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(58,36,21,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  shadowText(ctx, 'PAUSED', VIEW.width / 2, 340, 72, PALETTE.cream);
  text(ctx, 'Press P to keep running', VIEW.width / 2, 392, 26, PALETTE.cream, 'center', '600');
}
