// Full-screen scenes: title, stage intro card, stage clear, pause, and the caught / escaped endings.
import { WIDTH, HEIGHT, HUD_H, PALETTE as C } from './config.js';
import { STAGES } from './levels.js';
import { createRandom } from './random.js';
import { drawTurkey, drawFarmer, drawOven, drawKnife, drawCorn, drawFlame, drawMedal, drawDog } from './sprites.js';

function outlinedText(ctx, text, x, y, size, fill, stroke = C.ink, width = 8) {
  ctx.font = `900 ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function plainText(ctx, text, x, y, size, color = C.cream, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(43,26,18,${alpha})`;
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
}

function button(ctx, text, x, y, t) {
  const pulse = 1 + Math.sin(t * 5) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = C.red;
  ctx.strokeStyle = C.cream;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-190, -26, 380, 52, 26);
  ctx.fill();
  ctx.stroke();
  plainText(ctx, text, 0, 8, 22, C.cream);
  ctx.restore();
}

// Sunset sky, hills, falling leaves and a red farmhouse: the autumn backdrop of the menus.
function drawFarmBackdrop(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#f4a04a');
  sky.addColorStop(0.55, '#f9d27a');
  sky.addColorStop(1, '#e9b35c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = 'rgba(255,240,200,0.75)';
  ctx.beginPath(); ctx.arc(780, 150, 60, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9803a';
  ctx.beginPath(); ctx.ellipse(220, 520, 420, 160, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b5692c';
  ctx.beginPath(); ctx.ellipse(800, 540, 460, 170, 0, Math.PI, 0); ctx.fill();
  // Farmhouse
  ctx.fillStyle = '#9c2f22';
  ctx.fillRect(640, 330, 150, 110);
  ctx.fillStyle = '#5a1c14';
  ctx.beginPath(); ctx.moveTo(625, 335); ctx.lineTo(715, 270); ctx.lineTo(805, 335); ctx.fill();
  ctx.fillStyle = '#ffd77a';
  ctx.fillRect(665, 360, 26, 24);
  ctx.fillRect(740, 360, 26, 24);
  ctx.fillStyle = '#5a1c14';
  ctx.fillRect(760, 280, 14, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(767 + Math.sin(t + i) * 6, 265 - i * 18 - ((t * 10) % 18), 7 + i * 2, 0, Math.PI * 2); ctx.fill();
  }
  // Ground
  ctx.fillStyle = '#8fa443';
  ctx.fillRect(0, 470, WIDTH, HEIGHT - 470);
  ctx.fillStyle = '#7a8f39';
  ctx.fillRect(0, 470, WIDTH, 8);
  // Falling leaves
  const rnd = createRandom(7);
  for (let i = 0; i < 26; i++) {
    const sx = rnd() * WIDTH;
    const speed = 20 + rnd() * 30;
    const y = (rnd() * HEIGHT + t * speed) % HEIGHT;
    const x = sx + Math.sin(t + i) * 20;
    ctx.fillStyle = [C.orange, C.rust, C.gold, C.red][i % 4];
    ctx.beginPath(); ctx.ellipse(x, y, 6, 3, t + i, 0, Math.PI * 2); ctx.fill();
  }
}

function drawKitchenBackdrop(ctx) {
  ctx.fillStyle = '#f3e3c3';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let y = 0; y < 300; y += 40) {
    for (let x = (y / 40) % 2 ? 0 : 40; x < WIDTH; x += 80) {
      ctx.fillStyle = '#ead3a8';
      ctx.fillRect(x, y, 40, 40);
    }
  }
  ctx.fillStyle = '#9b5d33';
  ctx.fillRect(0, 300, WIDTH, HEIGHT - 300);
  ctx.fillStyle = '#e9dcc6';
  ctx.fillRect(0, 300, WIDTH, 26);
  // Window with the woods outside
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(80, 60, 200, 150);
  ctx.fillStyle = '#f9c06a';
  ctx.fillRect(92, 72, 176, 126);
  ctx.fillStyle = '#4f7a2c';
  ctx.beginPath(); ctx.arc(140, 200, 50, Math.PI, 0); ctx.arc(230, 200, 40, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(176, 72, 8, 126);
}

function drawForestBackdrop(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#f07b3f');
  sky.addColorStop(0.6, '#ffd27a');
  sky.addColorStop(1, '#ffe7b0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = 'rgba(255,248,220,0.9)';
  ctx.beginPath(); ctx.arc(480, 400, 90, 0, Math.PI * 2); ctx.fill();
  const rnd = createRandom(21);
  for (let i = 0; i < 16; i++) {
    const x = i * 64 + rnd() * 30;
    const h = 160 + rnd() * 120;
    ctx.fillStyle = '#5a3418';
    ctx.fillRect(x - 6, 470 - h * 0.4, 12, h * 0.4);
    ctx.fillStyle = [C.orange, C.rust, C.gold, '#b5481f'][i % 4];
    ctx.beginPath(); ctx.arc(x, 470 - h * 0.5, 40 + rnd() * 20, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#7c8a34';
  ctx.fillRect(0, 470, WIDTH, HEIGHT - 470);
  for (let i = 0; i < 20; i++) {
    const x = (i * 97 + t * 25) % WIDTH;
    const y = (i * 53 + t * 40) % 470;
    ctx.fillStyle = [C.orange, C.gold, C.rust][i % 3];
    ctx.beginPath(); ctx.ellipse(x, y, 6, 3, t + i, 0, Math.PI * 2); ctx.fill();
  }
}

function speechBubble(ctx, text, x, y) {
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = C.cream;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 22, w, 38, 12);
  ctx.moveTo(x - 10, y + 16); ctx.lineTo(x, y + 32); ctx.lineTo(x + 10, y + 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3);
}

// A small framed card of a stage's real terrain, numbered and named.
function stageCard(ctx, preview, index, x, y, w, h, medal = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((index - 1) * 0.04);
  ctx.fillStyle = C.cream;
  ctx.fillRect(-4, -4, w + 8, h + 26);
  if (preview) ctx.drawImage(preview, 0, 0, w, h);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(-4, -4, w + 8, h + 26);
  ctx.fillStyle = C.red;
  ctx.beginPath(); ctx.arc(4, 4, 11, 0, Math.PI * 2); ctx.fill();
  plainText(ctx, String(index + 1), 4, 9, 14, C.cream);
  plainText(ctx, STAGES[index].name.replace('The ', ''), w / 2, h + 16, 14, C.ink);
  if (medal > 0) drawMedal(ctx, w - 6, 8, medal, 1.2);
  ctx.restore();
}

export function drawTitle(ctx, t, best, previews = [], bestMedals = []) {
  drawFarmBackdrop(ctx, t);
  outlinedText(ctx, 'A THANKSGIVING TURKEY ESCAPE', WIDTH / 2, 46, 22, C.cream, C.ink, 6);
  outlinedText(ctx, 'DRUMSTICK', WIDTH / 2, 120, 78, C.gold, C.ink, 12);
  outlinedText(ctx, 'DASH!', WIDTH / 2, 190, 78, C.red, C.ink, 12);

  // Cast: the farmer with his carving knife, the hot oven, and our turkey legging it.
  drawOven(ctx, 105, 400, 0.9 + Math.sin(t * 6) * 0.1, 3);
  drawFlame(ctx, 105, 322 + Math.sin(t * 8) * 4, 60, t);
  drawFarmer(ctx, 280, 420, { facing: 0, walkT: t * 10, state: 'chase', scale: 3.2 });
  speechBubble(ctx, 'Here, turkey turkey...', 250, 236);
  drawKnife(ctx, 500 + Math.sin(t * 3) * 10, 290, -1, 2.2);
  drawDog(ctx, 450, 428, { facing: 0, walkT: t * 12, barking: true, scale: 2.6 });
  drawCorn(ctx, 660, 430, 2);
  drawTurkey(ctx, 830, 420 - Math.abs(Math.sin(t * 9)) * 16, { facing: 0, walkT: t * 14, scale: 3.8, scared: true });

  // Bottom: controls on the left, the three stages as postcards on the right.
  panel(ctx, 16, 462, 928, 130);
  plainText(ctx, 'HOW TO ESCAPE', 30, 488, 15, C.gold, 'left');
  const controls = [
    'WASD / Arrows: run     Shift: dash',
    'Space: jump low fences     E: hide in hay',
    'Click: toss a corn decoy     P pause, M mute',
  ];
  controls.forEach((line, i) => plainText(ctx, line, 30, 512 + i * 22, 15, C.cream, 'left', 'normal'));
  plainText(ctx, best > 0 ? `Best score: ${best}` : 'Dodge the oven and the carving knife!', 30, 580, 13, '#e8c9a0', 'left', 'normal');
  plainText(ctx, 'THE ROUTE', 545, 488, 15, C.gold, 'left');
  for (let i = 0; i < STAGES.length; i++) stageCard(ctx, previews[i], i, 545 + i * 132, 498, 112, 67, bestMedals[i]);
  button(ctx, 'PRESS ENTER OR CLICK TO RUN', WIDTH / 2, 618, t);
}

export function drawStageIntro(ctx, stage, t) {
  ctx.fillStyle = 'rgba(43,26,18,0.55)';
  ctx.fillRect(0, HUD_H, WIDTH, HEIGHT - HUD_H);
  panel(ctx, 230, 220, 500, 200, 0.9);
  plainText(ctx, `STAGE ${stage.index + 1} OF ${STAGES.length}`, WIDTH / 2, 262, 18, C.gold);
  outlinedText(ctx, stage.def.name.toUpperCase(), WIDTH / 2, 320, 50, C.cream, C.rust, 8);
  plainText(ctx, stage.def.tip, WIDTH / 2, 362, 15, C.cream, 'center', 'normal');
  if (Math.floor(t * 3) % 2 === 0) plainText(ctx, 'Get to the EXIT sign!', WIDTH / 2, 398, 16, C.gold);
}

export function drawStageClear(ctx, stage, bonus) {
  ctx.fillStyle = 'rgba(43,26,18,0.5)';
  ctx.fillRect(0, HUD_H, WIDTH, HEIGHT - HUD_H);
  panel(ctx, 230, 200, 500, 250, 0.9);
  outlinedText(ctx, 'GOT AWAY!', WIDTH / 2, 262, 52, C.gold, C.ink, 8);
  plainText(ctx, `${stage.def.name} cleared`, WIDTH / 2, 294, 18, C.cream);
  drawMedal(ctx, 330, 360, bonus.medal, 3);
  const medalName = ['', 'BRONZE', 'SILVER', 'GOLD'][bonus.medal];
  plainText(ctx, `${medalName} MEDAL +${bonus.medalBonus}`, 390, 336, 20, C.gold, 'left');
  plainText(ctx, `Speed bonus +${bonus.timeBonus}`, 390, 364, 16, C.cream, 'left', 'normal');
  plainText(ctx, bonus.sneakBonus ? `Never spotted +${bonus.sneakBonus}` : 'Spotted: no sneak bonus', 390, 388, 16, bonus.sneakBonus ? '#9fd36a' : '#e8c9a0', 'left', 'normal');
  plainText(ctx, stage.hurt ? 'Took a hit' : 'Not a feather lost', 390, 412, 16, stage.hurt ? '#e8c9a0' : '#9fd36a', 'left', 'normal');
  plainText(ctx, 'Gold: never spotted and never hurt', WIDTH / 2, 438, 12, '#b89470', 'center', 'normal');
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(43,26,18,0.6)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  outlinedText(ctx, 'PAUSED', WIDTH / 2, 300, 64, C.cream);
  plainText(ctx, 'P to keep running   Esc for title', WIDTH / 2, 350, 18, C.gold);
}

const CAUSE_LINES = {
  farmer: 'The farmer scooped you up.',
  oven: 'Too close to the oven. Golden brown.',
  knife: 'The carving knife found its mark.',
};

function rankTitle(run) {
  if (run.spotted === 0) return 'Ghost Gobbler';
  if (run.spotted <= 3) return 'Sly Drumstick';
  if (run.spotted <= 7) return 'Lucky Bird';
  return 'Loud Gobbler';
}

function statsPanel(ctx, run, best, y) {
  panel(ctx, 300, y, 360, 130, 0.85);
  // The medal earned on each stage this run, empty slots for the ones not reached.
  panel(ctx, 672, y, 64, 130, 0.85);
  for (let i = 0; i < STAGES.length; i++) drawMedal(ctx, 704, y + 26 + i * 40, run.medals[i] || 0, 1.5);
  const secs = Math.floor(run.time);
  const rows = [
    ['Score', String(run.score)],
    ['Best', String(best)],
    ['Stages cleared', `${run.stagesCleared} / ${STAGES.length}`],
    ['Times spotted', String(run.spotted)],
    ['Time', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`],
  ];
  rows.forEach(([k, v], i) => {
    plainText(ctx, k, 330, y + 28 + i * 22, 16, '#e8c9a0', 'left', 'normal');
    plainText(ctx, v, 630, y + 28 + i * 22, 16, C.cream, 'right');
  });
}

export function drawCaught(ctx, run, best, t) {
  drawKitchenBackdrop(ctx);
  drawOven(ctx, 820, 250, 1, 4);
  drawFlame(ctx, 820, 268, 40, t);
  // The platter: our turkey tied up in a roasting dish, steaming.
  ctx.fillStyle = '#c9ccd2';
  ctx.beginPath(); ctx.ellipse(480, 330, 200, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9aa0a8';
  ctx.beginPath(); ctx.ellipse(480, 326, 170, 28, 0, 0, Math.PI * 2); ctx.fill();
  drawTurkey(ctx, 480, 300, { facing: 0, scale: 3.4, scared: true });
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const sx = 420 + i * 60;
    ctx.moveTo(sx, 200);
    ctx.bezierCurveTo(sx - 15, 180 - ((t * 30) % 20), sx + 15, 160, sx, 140);
    ctx.stroke();
  }
  drawFarmer(ctx, 170, 300, { facing: 0, state: 'chase', walkT: t * 6, scale: 3 });
  speechBubble(ctx, 'Dinner is served!', 200, 120);
  outlinedText(ctx, 'CAUGHT!', WIDTH / 2, 90, 76, C.red, C.ink, 12);
  plainText(ctx, CAUSE_LINES[run.cause] || CAUSE_LINES.farmer, WIDTH / 2, 400, 20, C.cream);
  statsPanel(ctx, run, best, 418);
  button(ctx, 'R OR CLICK: TRY AGAIN', WIDTH / 2, 600, t);
}

export function drawEscaped(ctx, run, best, t) {
  drawForestBackdrop(ctx, t);
  drawFarmer(ctx, 110, 470, { facing: 0, state: 'search', walkT: 0, scale: 1.6 });
  speechBubble(ctx, 'Tofu again...', 120, 360);
  drawTurkey(ctx, 640 + Math.sin(t * 2) * 30, 462 - Math.abs(Math.sin(t * 9)) * 20, { facing: 0, walkT: t * 14, scale: 3.2 });
  outlinedText(ctx, 'ESCAPED!', WIDTH / 2, 100, 80, C.gold, C.ink, 12);
  plainText(ctx, 'Free as a bird. Happy Thanksgiving!', WIDTH / 2, 145, 22, C.ink);
  outlinedText(ctx, `Rank: ${rankTitle(run)}`, WIDTH / 2, 190, 28, C.cream, C.rust, 6);
  statsPanel(ctx, run, best, 228);
  button(ctx, 'R OR CLICK: RUN AGAIN', WIDTH / 2, 600, t);
}
