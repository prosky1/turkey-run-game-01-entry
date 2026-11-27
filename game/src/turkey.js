// The turkey: physics (run, jump, wing-flap, duck) and all of its canvas
// art — a proud tail fan, wattle, flapping wing and scissoring legs. The
// turkey runs in place at a fixed screen x while the world scrolls past.

import { VIEW, RUN, PALETTE } from './config.js';

export const TURKEY_X = 330;
export const TURKEY_W = 96;
export const TURKEY_H = 108;

export function createTurkey() {
  return {
    y: VIEW.groundY - TURKEY_H,   // top-left y of the body box
    vy: 0,
    grounded: true,
    ducking: false,
    canFlap: false,
    runPhase: 0,                  // leg/wing animation clock
    stumble: 0,                   // frames of stumble left
    invulnerable: 0,
    blink: 0,
    reset() {
      this.y = VIEW.groundY - TURKEY_H; this.vy = 0; this.grounded = true;
      this.ducking = false; this.canFlap = false; this.stumble = 0; this.invulnerable = 0;
    },
  };
}

export function turkeyBox(t) {
  // Collision box shrinks when ducking so low knives and pins pass overhead.
  if (t.ducking && t.grounded) return { x: TURKEY_X - 8, y: t.y + 52, w: TURKEY_W + 10, h: TURKEY_H - 52 };
  return { x: TURKEY_X + 6, y: t.y + 8, w: TURKEY_W - 18, h: TURKEY_H - 12 };
}

export function stepTurkey(t, input, events) {
  t.runPhase += 0.32;
  if (t.stumble > 0) t.stumble--;
  if (t.invulnerable > 0) t.invulnerable--;
  t.blink = (t.blink + 1) % 240;

  t.ducking = input.isHeld('duck') && t.grounded;
  if (input.wasPressed('duck') && t.grounded) events.push('duck');

  if (input.wasPressed('jump')) {
    if (t.grounded) {
      t.vy = RUN.jumpVelocity; t.grounded = false; t.canFlap = true; events.push('jump');
    } else if (t.canFlap) {
      t.vy = RUN.flapVelocity; t.canFlap = false; events.push('flap');
    }
  }

  if (!t.grounded) {
    t.vy += RUN.gravity;
    t.y += t.vy;
    if (t.y >= VIEW.groundY - TURKEY_H) {
      t.y = VIEW.groundY - TURKEY_H; t.vy = 0; t.grounded = true; t.canFlap = false;
      events.push('land');
    }
  }
}

function leg(ctx, x, y, phase, color) {
  const swing = Math.sin(phase) * 16;
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + swing * 0.4, y + 16); ctx.lineTo(x + swing, y + 30); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + swing, y + 30); ctx.lineTo(x + swing + 9, y + 32);
  ctx.moveTo(x + swing, y + 30); ctx.lineTo(x + swing + 5, y + 26);
  ctx.stroke();
}

export function drawTurkey(ctx, t, opts = {}) {
  const hero = opts.hero === true;
  const scale = hero ? 1.9 : 1;
  const x = hero ? opts.x : TURKEY_X;
  const baseY = hero ? opts.y : t.y + TURKEY_H;
  const duck = !hero && t.ducking && t.grounded;
  const airborne = !hero && !t.grounded;
  const wobble = t.stumble > 0 ? Math.sin(t.runPhase * 3) * 0.12 : 0;

  ctx.save();
  ctx.translate(x + TURKEY_W / 2, baseY);
  ctx.scale(scale, scale);
  ctx.rotate(wobble);
  if (t.invulnerable > 0 && Math.floor(t.invulnerable / 5) % 2 === 0) ctx.globalAlpha = 0.45;

  const bodyY = duck ? -34 : -62;

  // Tail fan: five striped feathers fanned behind the body.
  const fanSpread = hero ? 1.15 : 0.9;
  for (let i = 0; i < 5; i++) {
    const a = -0.5 - i * 0.42 * fanSpread + (duck ? 0.25 : 0);
    ctx.save();
    ctx.translate(-26, bodyY + 6); ctx.rotate(a);
    ctx.fillStyle = PALETTE.turkeyFan[i];
    ctx.beginPath(); ctx.ellipse(0, -34, 11, 38, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath(); ctx.ellipse(0, -58, 6, 9, 0, 0, 6.29); ctx.fill();
    ctx.restore();
  }

  // Legs (hidden when ducking — the bird is sliding).
  if (!duck && !airborne) {
    leg(ctx, -6, -32, t.runPhase, PALETTE.burntOrange);
    leg(ctx, 12, -32, t.runPhase + Math.PI, PALETTE.burntOrange);
  } else if (airborne) {
    leg(ctx, -6, -32, 1.2, PALETTE.burntOrange);
    leg(ctx, 12, -32, 2.4, PALETTE.burntOrange);
  }

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath(); ctx.ellipse(0, bodyY, duck ? 52 : 46, duck ? 26 : 36, duck ? 0.08 : -0.12, 0, 6.29); ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath(); ctx.ellipse(-8, bodyY + 12, 34, 20, -0.1, 0, 6.29); ctx.fill();

  // Wing: flaps hard in the air, pumps while running.
  const wingAngle = airborne ? Math.sin(t.runPhase * 2.4) * 0.9 - 0.4 : Math.sin(t.runPhase) * 0.35 + 0.2;
  ctx.save();
  ctx.translate(-2, bodyY - 8); ctx.rotate(wingAngle);
  ctx.fillStyle = '#a06838';
  ctx.beginPath(); ctx.ellipse(-16, 6, 30, 14, 0.5, 0, 6.29); ctx.fill();
  ctx.strokeStyle = PALETTE.turkeyDark; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-38, 14); ctx.lineTo(-6, -2); ctx.stroke();
  ctx.restore();

  // Neck, head, beak, wattle.
  const headX = duck ? 46 : 40;
  const headY = bodyY - (duck ? 22 : 30);
  ctx.strokeStyle = PALETTE.turkeyBody; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(28, bodyY - 6); ctx.quadraticCurveTo(headX - 2, bodyY - 22, headX, headY + 8); ctx.stroke();
  ctx.fillStyle = '#b07a45';
  ctx.beginPath(); ctx.arc(headX, headY, 15, 0, 6.29); ctx.fill();
  // Snood + wattle.
  ctx.fillStyle = PALETTE.rust;
  ctx.beginPath(); ctx.ellipse(headX + 10, headY - 2, 5, 9, 0.4, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX + 6, headY + 13, 6, 10, 0.15, 0, 6.29); ctx.fill();
  // Beak.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.moveTo(headX + 12, headY - 3); ctx.lineTo(headX + 30, headY + 1); ctx.lineTo(headX + 12, headY + 5); ctx.closePath(); ctx.fill();
  // Eye (blinks; wide when the farmer is close).
  const scared = opts.scared === true;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(headX + 5, headY - 4, scared ? 6 : 5, 0, 6.29); ctx.fill();
  if (t.blink < 8 && !scared) {
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(headX + 1, headY - 4); ctx.lineTo(headX + 9, headY - 4); ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.arc(headX + 6.5, headY - 4, 2.6, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}
