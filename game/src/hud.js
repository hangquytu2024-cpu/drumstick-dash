// The top bar during a run: lives, stage, score, corn, dash, farmer alert and time.
import { WIDTH, HEIGHT, HUD_H, DASH_COOLDOWN, PALETTE as C } from './config.js';
import { STAGES } from './levels.js';
import { drawCorn } from './sprites.js';
import { isMuted } from './audio.js';

function label(ctx, text, x, y, size = 12, color = '#e8c9a0', align = 'left') {
  ctx.font = `bold ${size}px sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

function drawLifeFeather(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.4);
  ctx.fillStyle = full ? C.orange : '#5a3a26';
  ctx.beginPath(); ctx.ellipse(0, 0, 6, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = full ? C.cream : '#6b4a35';
  ctx.beginPath(); ctx.ellipse(0, -10, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = full ? C.rust : '#4a2c17';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, -12); ctx.stroke();
  ctx.restore();
}

function farmerStatus(stage) {
  if (stage.farmers.some((f) => f.state === 'chase')) return { text: 'CHASING YOU!', color: '#ff5a4e' };
  if (stage.farmers.some((f) => f.state === 'search')) return { text: 'Searching...', color: C.gold };
  if (stage.turkey.hidden) return { text: 'You are hidden', color: '#9fd36a' };
  return { text: 'Patrolling', color: '#e8c9a0' };
}

// Context tips: always for hiding, and a short tutorial during the first stage.
function pickHint(run, stage) {
  const t = stage.turkey;
  const near = (kind, r) => stage.level.grid.some((row, y) => row.some((tile, x) =>
    tile === kind && Math.hypot(x + 0.5 - t.x, y + 0.5 - t.y) < r));
  if (t.hidden) return 'Hidden! Move or press E to slip out.';
  const chased = stage.farmers.some((f) => f.state === 'chase');
  if (chased && near('H', 1.2)) return 'Not while he watches: he saw you dive in. Break his line of sight first!';
  if (stage.index > 0) return null;
  if (near('H', 0.8)) return 'Press E to hide in the hay.';
  if (near('L', 1.6)) return 'Space: jump the low fence. The farmer has to go around!';
  if (chased) return 'Shift to dash! Lose him behind walls, then hide.';
  if (stage.time < 8) return 'Sneak to the EXIT. Stay out of the farmer\'s yellow vision cone.';
  if (run.corn > 0 && stage.time < 25) return 'Click to toss corn: the farmer goes to check the noise.';
  return null;
}

export function drawHint(ctx, run, stage) {
  const hint = pickHint(run, stage);
  if (!hint) return;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(hint).width + 32;
  const x = (WIDTH - w) / 2;
  const y = HEIGHT - 44;
  ctx.fillStyle = 'rgba(43,26,18,0.82)';
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 30, 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.cream;
  ctx.textAlign = 'center';
  ctx.fillText(hint, WIDTH / 2, y + 20);
}

export function drawHud(ctx, run, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, HUD_H);
  g.addColorStop(0, '#4a2c17');
  g.addColorStop(1, '#2b1a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HUD_H);
  ctx.fillStyle = C.orange;
  ctx.fillRect(0, HUD_H - 3, WIDTH, 3);

  label(ctx, 'LIVES', 16, 18);
  for (let i = 0; i < 3; i++) drawLifeFeather(ctx, 30 + i * 22, 42, i < run.lives);

  label(ctx, `STAGE ${stage.index + 1}/${STAGES.length}`, 110, 18);
  label(ctx, stage.def.name, 110, 44, 20, C.cream);

  label(ctx, 'SCORE', 300, 18);
  label(ctx, String(run.score).padStart(5, '0'), 300, 46, 24, C.gold);

  label(ctx, 'CORN', 410, 18);
  drawCorn(ctx, 422, 40, 0.9);
  label(ctx, `x${run.corn}`, 436, 46, 20, C.cream);

  label(ctx, 'DASH', 495, 18);
  const ready = 1 - stage.turkey.dashCd / DASH_COOLDOWN;
  ctx.fillStyle = '#5a3a26';
  ctx.fillRect(495, 30, 60, 12);
  ctx.fillStyle = ready >= 1 ? '#9fd36a' : C.orange;
  ctx.fillRect(495, 30, 60 * Math.min(1, ready), 12);
  label(ctx, ready >= 1 ? 'READY' : '', 525, 56, 10, '#9fd36a', 'center');

  label(ctx, 'FARMER ALERT', 590, 18);
  const alert = Math.max(0, ...stage.farmers.map((f) => f.alert));
  ctx.fillStyle = '#5a3a26';
  ctx.fillRect(590, 26, 160, 14);
  const ag = ctx.createLinearGradient(590, 0, 750, 0);
  ag.addColorStop(0, C.gold);
  ag.addColorStop(1, C.red);
  ctx.fillStyle = ag;
  ctx.fillRect(590, 26, 160 * alert, 14);
  const status = farmerStatus(stage);
  label(ctx, status.text, 590, 57, 13, status.color);

  label(ctx, 'TIME', 780, 18);
  const secs = Math.floor(run.time);
  label(ctx, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 780, 46, 22, C.cream);
  label(ctx, isMuted() ? 'M: sound off' : 'M: mute', 944, 18, 10, '#b89470', 'right');
  label(ctx, 'P: pause', 944, 32, 10, '#b89470', 'right');
}
