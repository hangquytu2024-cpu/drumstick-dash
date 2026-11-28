// Particles and juice: feathers, dust puffs, hay straws, oven embers and smoke, alarm rings,
// floating text, screen shake, slow motion. Only data and motion here; render-world.js draws them.
const FEATHER_COLORS = ['#7a4a26', '#c2491d', '#f28c28', '#ffc93c', '#fff3dc'];
const STRAW_COLORS = ['#e8c25a', '#f3d98a', '#b8902e'];
const EMBER_COLORS = ['#ffc93c', '#f28c28', '#ff5a1e'];

export function addText(stage, x, y, text, color = '#fff3dc', size = 18) {
  stage.texts.push({ x, y, text, color, size, life: 1.2, max: 1.2 });
}

function spray(stage, kind, x, y, count, speed, life, colors, gravity = 0.8) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.6;
    const s = speed * (0.5 + Math.random() * 0.7);
    stage.particles.push({
      kind, x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - speed * 0.3,
      spin: a,
      gravity,
      life: life * (0.7 + Math.random() * 0.5),
      max: life,
      color: colors[i % colors.length],
    });
  }
}

export function addFeathers(stage, x, y, count) {
  spray(stage, 'feather', x, y, count, 2.6, 1.2, FEATHER_COLORS);
}

export function addStraw(stage, x, y, count = 10) {
  spray(stage, 'straw', x, y, count, 2.2, 0.8, STRAW_COLORS, 1.4);
}

export function addDust(stage, x, y, big = false) {
  stage.particles.push({
    kind: 'dust', x: x + (Math.random() - 0.5) * 0.3, y: y + 0.3, vx: 0, vy: -0.2,
    spin: 0, gravity: 0, life: big ? 0.6 : 0.4, max: big ? 0.6 : 0.4, size: big ? 9 : 5, color: '#fff3dc',
  });
}

export function addEmber(stage, x, y) {
  stage.particles.push({
    kind: 'ember', x: x + (Math.random() - 0.5) * 0.8, y: y + (Math.random() - 0.5) * 0.8,
    vx: (Math.random() - 0.5) * 1.2, vy: -1 - Math.random() * 1.5, spin: 0, gravity: -0.3,
    life: 0.6, max: 0.6, color: EMBER_COLORS[Math.floor(Math.random() * 3)],
  });
}

export function addSmoke(stage, x, y) {
  stage.particles.push({
    kind: 'smoke', x, y, vx: (Math.random() - 0.5) * 0.4, vy: -0.7, spin: 0, gravity: 0,
    life: 1.2, max: 1.2, size: 8, color: '#8a8a8a',
  });
}

export function addRing(stage, x, y, color) {
  stage.particles.push({ kind: 'ring', x, y, vx: 0, vy: 0, spin: 0, gravity: 0, life: 0.5, max: 0.5, color });
}

export function shake(stage, amount) {
  stage.shake = Math.max(stage.shake, amount);
}

export function slowMotion(stage, seconds) {
  stage.slowmo = Math.max(stage.slowmo, seconds);
}

export function updateEffects(stage, dt) {
  for (const p of stage.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const drag = p.kind === 'feather' ? 0.94 : 0.9;
    p.vx *= drag;
    p.vy = p.vy * drag + p.gravity * dt;
    p.spin += dt * 4;
    p.life -= dt;
  }
  stage.particles = stage.particles.filter((p) => p.life > 0);
  if (stage.particles.length > 400) stage.particles.splice(0, stage.particles.length - 400);
  for (const t of stage.texts) {
    t.y -= dt * 0.9;
    t.life -= dt;
  }
  stage.texts = stage.texts.filter((t) => t.life > 0);
  stage.shake = Math.max(0, stage.shake - dt);
  stage.flash = Math.max(0, stage.flash - dt);
}
