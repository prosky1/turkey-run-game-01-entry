// The farmer: Gobble Run's chaser. He never stops — the "gap" between him
// and the turkey drains over time, faster as the run goes on, and jumps
// closer whenever the turkey stumbles. Corn bursts push him back. When the
// gap hits zero the turkey is caught. He is drawn with a net, a fork and
// very determined eyebrows.

import { VIEW, CHASE, PALETTE } from './config.js';

export function createFarmer() {
  return {
    gap: CHASE.gapStart,
    runPhase: 0,
    caught: false,
    reset() { this.gap = CHASE.gapStart; this.caught = false; },
  };
}

// Screen x of the farmer: gap 100 parks him off-screen left, gap 0 puts his
// net right on the turkey.
export function farmerX(gap) {
  return -190 + (100 - gap) * 4.6;
}

export function stepFarmer(f, distanceMeters, events) {
  f.runPhase += 0.3;
  const drift = CHASE.farmerDrift + distanceMeters * CHASE.farmerDriftGrowth;
  f.gap = Math.max(0, Math.min(CHASE.gapMax, f.gap - drift));
  if (f.gap <= 0 && !f.caught) { f.caught = true; events.push('caught'); }
}

export function farmerStumblesCloser(f) {
  f.gap = Math.max(0, f.gap - CHASE.stumbleGapLoss);
}

export function farmerFallsBehind(f) {
  f.gap = Math.min(CHASE.gapMax, f.gap + CHASE.cornGapGain);
}

function farmerLeg(ctx, x, y, phase, color) {
  const swing = Math.sin(phase) * 20;
  ctx.strokeStyle = color; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + swing * 0.5, y + 34); ctx.lineTo(x + swing, y + 64); ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x + swing - 4, y + 60, 22, 9);
}

export function drawFarmer(ctx, f) {
  const x = farmerX(f.gap);
  if (x < -230) return;
  const baseY = VIEW.groundY;
  const bob = Math.abs(Math.sin(f.runPhase)) * 5;
  const lean = 0.16;

  ctx.save();
  ctx.translate(x, baseY - bob);
  ctx.rotate(lean);

  // Legs in overalls.
  farmerLeg(ctx, -4, -78, f.runPhase, PALETTE.farmerPants);
  farmerLeg(ctx, 14, -78, f.runPhase + Math.PI, PALETTE.farmerPants);

  // Torso: red checked shirt + overall bib.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.beginPath(); ctx.ellipse(4, -112, 30, 38, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = PALETTE.farmerPants;
  ctx.fillRect(-16, -128, 40, 34);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-13, -124, 6, 6); ctx.fillRect(15, -124, 6, 6);

  // Rear arm pumping.
  const armSwing = Math.sin(f.runPhase + Math.PI) * 14;
  ctx.strokeStyle = PALETTE.farmerShirt; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -126); ctx.lineTo(-26 + armSwing * 0.4, -100); ctx.lineTo(-20 + armSwing, -76); ctx.stroke();

  // Front arm reaching forward with the net.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.beginPath(); ctx.moveTo(22, -126); ctx.lineTo(48, -112); ctx.lineTo(72, -118); ctx.stroke();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(74, -118, 7, 0, 6.29); ctx.fill();

  // The net: long handle, hoop and mesh.
  ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(72, -118); ctx.lineTo(150, -132); ctx.stroke();
  ctx.strokeStyle = PALETTE.metalDark; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(172, -134, 26, 34, 0.2, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,243,220,0.85)'; ctx.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(172 + i * 9 - 6, -162); ctx.lineTo(172 + i * 9 + 4, -106); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(148, -134 + i * 12); ctx.lineTo(196, -134 + i * 12 - 6); ctx.stroke();
  }

  // Head: determined, moustache, straw hat.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath(); ctx.arc(10, -164, 19, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5d3d22';
  ctx.beginPath(); ctx.ellipse(20, -152, 12, 5, 0.15, 0, 6.29); ctx.fill(); // moustache
  ctx.strokeStyle = '#5d3d22'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(14, -172); ctx.lineTo(26, -168); ctx.stroke(); // angry brow
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(21, -165, 4.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(22.5, -165, 2.2, 0, 6.29); ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c66a';
  ctx.beginPath(); ctx.ellipse(8, -180, 34, 8, -0.05, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(8, -184, 19, 12, 0, 3.14, 6.29); ctx.fill();
  ctx.fillStyle = PALETTE.rust;
  ctx.fillRect(-10, -186, 36, 5);

  ctx.restore();
}
