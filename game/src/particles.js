// Tiny particle system for Gobble Run: feather puffs when the turkey is
// hit, dust at its feet, sparkle on corn, drifting autumn leaves and the
// confetti burst when it escapes. Particles are plain objects in one array;
// the system steps and draws them each frame.

export function createParticles() {
  const list = [];

  function spawn(p) { list.push({ life: 0, maxLife: 40, vx: 0, vy: 0, g: 0, size: 4, rot: 0, vr: 0, color: '#fff', shape: 'dot', ...p }); }

  return {
    featherPuff(x, y, count = 10) {
      const colors = ['#c1442e', '#e07b39', '#f2c94c', '#8a5a33'];
      for (let i = 0; i < count; i++) {
        spawn({ x, y, vx: -1 - Math.random() * 3, vy: -1 - Math.random() * 3, g: 0.08,
          size: 7 + Math.random() * 6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
          color: colors[i % colors.length], shape: 'feather', maxLife: 50 + Math.random() * 30 });
      }
    },
    dust(x, y) {
      spawn({ x, y, vx: -1.5 - Math.random() * 2, vy: -0.4 - Math.random(), g: -0.01,
        size: 5 + Math.random() * 7, color: 'rgba(160,120,80,0.5)', shape: 'puff', maxLife: 26 });
    },
    sparkle(x, y) {
      for (let i = 0; i < 8; i++) {
        spawn({ x, y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, g: 0.03,
          size: 3 + Math.random() * 3, color: '#f2c94c', shape: 'star', maxLife: 30 });
      }
    },
    leaf(x, y, wind) {
      const colors = ['#c1442e', '#e07b39', '#f2c94c', '#a0522d'];
      spawn({ x, y, vx: wind - Math.random() * 1.5, vy: 0.6 + Math.random(), g: 0.005,
        size: 6 + Math.random() * 6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)], shape: 'leaf', maxLife: 220 });
    },
    confetti(x, y) {
      const colors = ['#c1442e', '#e07b39', '#f2c94c', '#7a8b3d', '#fff3dc'];
      for (let i = 0; i < 60; i++) {
        spawn({ x: x + (Math.random() - 0.5) * 300, y: y - Math.random() * 120,
          vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 2.5, g: 0.02,
          size: 5 + Math.random() * 5, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4,
          color: colors[i % colors.length], shape: 'leaf', maxLife: 160 + Math.random() * 80 });
      }
    },
    flame(x, y) {
      spawn({ x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 0.6,
        vy: -1.4 - Math.random(), g: -0.02, size: 6 + Math.random() * 8,
        color: Math.random() < 0.5 ? '#ff9d3c' : '#e2543e', shape: 'puff', maxLife: 22 });
    },
    step(scroll) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life++; p.x += p.vx - scroll * (p.shape === 'leaf' ? 0.35 : 0.9); p.y += p.vy; p.vy += p.g; p.rot += p.vr;
        if (p.life >= p.maxLife) list.splice(i, 1);
      }
    },
    draw(ctx) {
      for (const p of list) {
        const fade = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.max(0, fade);
        ctx.fillStyle = p.color;
        if (p.shape === 'feather') {
          ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, 6.29); ctx.fill();
        } else if (p.shape === 'leaf') {
          ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, 6.29); ctx.fill();
        } else if (p.shape === 'star') {
          ctx.fillRect(-p.size / 2, -1.5, p.size, 3); ctx.fillRect(-1.5, -p.size / 2, 3, p.size);
        } else {
          ctx.beginPath(); ctx.arc(0, 0, p.size * (p.shape === 'puff' ? 1 + p.life * 0.04 : 1), 0, 6.29); ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    clear() { list.length = 0; },
  };
}
