// Synthesized sound effects and a small looping banjo-ish tune, all made with WebAudio (no files).
let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;
let musicTempo = 0.15;
let chasing = false;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.45;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = 'square', vol = 0.15, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.2, freq = 1200, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t);
}

export const sfx = {
  pickup() { tone(880, 0.08, 'square', 0.12); tone(1320, 0.1, 'square', 0.1, null, 0.07); },
  jump() { tone(300, 0.2, 'triangle', 0.18, 620); },
  dash() { noise(0.18, 0.18, 2200); },
  throwCorn() { tone(600, 0.15, 'triangle', 0.12, 250); },
  spotted() { tone(520, 0.1, 'sawtooth', 0.14); tone(780, 0.18, 'sawtooth', 0.14, null, 0.1); },
  suspicious() { tone(400, 0.12, 'triangle', 0.12, 480); },
  lost() { tone(500, 0.25, 'triangle', 0.12, 300); },
  hit() { noise(0.25, 0.3, 700); tone(200, 0.25, 'square', 0.15, 90); },
  flame() { noise(0.5, 0.08, 400); },
  caught() { tone(330, 0.2, 'square', 0.18); tone(262, 0.2, 'square', 0.18, null, 0.2); tone(196, 0.5, 'square', 0.18, null, 0.4); },
  hide() { noise(0.15, 0.12, 900); },
  gobble() { for (let i = 0; i < 4; i++) tone(380 - i * 30, 0.06, 'sawtooth', 0.12, 260, i * 0.07); },
  stageClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'square', 0.13, null, i * 0.1)); },
  escaped() { [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'square', 0.13, null, i * 0.12)); },
  click() { tone(700, 0.05, 'square', 0.1); },
  bark() { for (let i = 0; i < 2; i++) { tone(320, 0.08, 'sawtooth', 0.18, 180, i * 0.22); noise(0.06, 0.15, 900, i * 0.22); } },
  dogEat() { for (let i = 0; i < 3; i++) noise(0.05, 0.12, 600, i * 0.12); },
  medal(rank) { [659, 784, 988, 1319].slice(0, rank + 1).forEach((f, i) => tone(f, 0.15, 'triangle', 0.14, null, 0.4 + i * 0.1)); },
  heartbeat() { tone(70, 0.12, 'sine', 0.35, 45); tone(65, 0.12, 'sine', 0.28, 40, 0.16); },
  poke() { noise(0.12, 0.25, 1500); tone(900, 0.06, 'square', 0.08, 500); },
  nearMiss() { tone(1200, 0.08, 'triangle', 0.14, 1800); tone(1600, 0.12, 'triangle', 0.12, 2400, 0.08); },
};

// A 16-step loop: bass on the beat, a plucky melody on top. Tempo rises each stage and in a chase.
const BASS = [110, 0, 110, 0, 147, 0, 147, 0, 131, 0, 131, 0, 98, 0, 123, 0];
const LEAD = [440, 494, 523, 0, 587, 523, 494, 0, 440, 392, 440, 0, 523, 494, 440, 392];

export function startMusic(stageIndex) {
  stopMusic();
  musicTempo = 0.16 - stageIndex * 0.015;
  const tick = () => {
    const step = musicStep % 16;
    if (BASS[step]) tone(BASS[step], 0.18, 'triangle', chasing ? 0.16 : 0.11);
    if (LEAD[step] && (step % 2 === 0 || chasing)) tone(LEAD[step] * (chasing ? 1.06 : 1), 0.1, 'square', 0.035);
    musicStep++;
    musicTimer = setTimeout(tick, (chasing ? musicTempo * 0.75 : musicTempo) * 1000);
  };
  tick();
}

export function stopMusic() {
  if (musicTimer) clearTimeout(musicTimer);
  musicTimer = null;
}

export function setChaseMusic(on) {
  chasing = on;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.45;
  return muted;
}

export function isMuted() {
  return muted;
}
