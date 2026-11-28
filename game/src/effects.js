// Floating text, feather bursts and screen shake: the juice layered over the stage.
const FEATHER_COLORS = ['#7a4a26', '#c2491d', '#f28c28', '#ffc93c', '#fff3dc'];

export function addText(stage, x, y, text, color = '#fff3dc', size = 18) {
  stage.texts.push({ x, y, text, color, size, life: 1.2 });
}

export function addFeathers(stage, x, y, count) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + i;
    const speed = 1.5 + (i % 5) * 0.6;
    stage.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 1,
      spin: a,
      life: 0.9 + (i % 3) * 0.3,
      color: FEATHER_COLORS[i % FEATHER_COLORS.length],
    });
  }
}

export function updateEffects(stage, dt) {
  for (const p of stage.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy = p.vy * 0.94 + 0.8 * dt;
    p.spin += dt * 4;
    p.life -= dt;
  }
  stage.particles = stage.particles.filter((p) => p.life > 0);
  for (const t of stage.texts) {
    t.y -= dt * 0.9;
    t.life -= dt;
  }
  stage.texts = stage.texts.filter((t) => t.life > 0);
  stage.shake = Math.max(0, stage.shake - dt);
  stage.flash = Math.max(0, stage.flash - dt);
}
