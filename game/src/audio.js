// All Gobble Run sound is synthesised with WebAudio — no audio files.
// Short oscillator blips give the gobble, the hop, the corn ding and the
// caught/escaped stings. The context is created lazily on first user input
// so browsers never complain about autoplay.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.15, vol = 0.3, delay = 0 }) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(end, 1), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst({ dur = 0.12, vol = 0.25, delay = 0, freq = 900 }) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

export const sfx = {
  jump()   { tone({ freq: 320, end: 640, type: 'square', dur: 0.14, vol: 0.18 }); },
  flap()   { noiseBurst({ dur: 0.1, vol: 0.2, freq: 1200 }); tone({ freq: 500, end: 800, dur: 0.1, vol: 0.12 }); },
  duck()   { tone({ freq: 400, end: 180, type: 'sine', dur: 0.1, vol: 0.15 }); },
  gobble() {
    for (let i = 0; i < 4; i++) tone({ freq: 180 + i * 30, end: 120, type: 'sawtooth', dur: 0.07, vol: 0.22, delay: i * 0.07 });
  },
  hit()    { noiseBurst({ dur: 0.2, vol: 0.35, freq: 500 }); tone({ freq: 200, end: 60, type: 'sawtooth', dur: 0.25, vol: 0.3 }); },
  corn()   { tone({ freq: 880, dur: 0.08, vol: 0.2 }); tone({ freq: 1320, dur: 0.12, vol: 0.2, delay: 0.07 }); },
  stage()  { [523, 659, 784].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.14, vol: 0.22, delay: i * 0.09 })); },
  caught() { [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, type: 'sawtooth', dur: 0.22, vol: 0.22, delay: i * 0.16 })); },
  escaped() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.18, vol: 0.24, delay: i * 0.11 }));
    sfx.gobble();
  },
  click()  { tone({ freq: 660, dur: 0.06, vol: 0.15 }); },
};
