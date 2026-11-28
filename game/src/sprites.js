// Hand-drawn canvas art for the characters and props: turkey, farmer, carving knife, corn, oven.
import { PALETTE as C } from './config.js';

const TAIL_COLORS = ['#7a4a26', '#c2491d', '#f28c28', '#ffc93c', '#c2491d', '#7a4a26', '#f28c28'];

function shadow(ctx, w) {
  ctx.fillStyle = 'rgba(43,26,18,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 12, w, w * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Draws the turkey centred on its feet-ish point. opts: facing, walkT, air (0..1 lift), scale, scared.
export function drawTurkey(ctx, x, y, opts = {}) {
  const { facing = 0, walkT = 0, lift = 0, scale = 1, scared = false, blink = false } = opts;
  const dir = Math.cos(facing) < -0.01 ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 12 - lift * 0.1);
  ctx.translate(0, -lift);
  ctx.scale(dir, 1);
  if (blink) ctx.globalAlpha = 0.45;

  // Tail fan
  for (let i = 0; i < TAIL_COLORS.length; i++) {
    const a = -2.75 + i * 0.36;
    ctx.save();
    ctx.translate(-7, -2);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = TAIL_COLORS[i];
    ctx.beginPath();
    ctx.ellipse(0, -11, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.ellipse(0, -20, 3, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs
  const swing = Math.sin(walkT) * 4;
  ctx.strokeStyle = C.orange;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, 5); ctx.lineTo(-2 + swing, 12);
  ctx.moveTo(3, 5); ctx.lineTo(3 - swing, 12);
  ctx.stroke();
  // Body and wing
  ctx.fillStyle = C.brown;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.darkBrown;
  ctx.beginPath();
  ctx.ellipse(-2, 1, 7, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head
  ctx.fillStyle = '#d9b9a3';
  ctx.beginPath();
  ctx.ellipse(8, -7, 3.5, 6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(10, -13, 5.5, 0, Math.PI * 2);
  ctx.fill();
  // Wattle and snood
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.ellipse(13, -7, 2.2, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(15, -13, 1.4, 3.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = C.gold;
  ctx.beginPath();
  ctx.moveTo(14.5, -14); ctx.lineTo(19, -12.5); ctx.lineTo(14.5, -11); ctx.closePath();
  ctx.fill();
  // Eye (big and worried when scared)
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(11, -15, scared ? 3 : 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(11.6, -15, scared ? 1.2 : 1.3, 0, Math.PI * 2);
  ctx.fill();
  if (scared) {
    ctx.fillStyle = '#8fd3ff';
    ctx.beginPath();
    ctx.ellipse(4, -19, 1.6, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// The farmer: straw hat, plaid shirt, overalls, a carving knife raised when he gives chase.
export function drawFarmer(ctx, x, y, opts = {}) {
  const { facing = Math.PI / 2, walkT = 0, state = 'patrol', scale = 1 } = opts;
  const dir = Math.cos(facing) < -0.01 ? -1 : 1;
  const chasing = state === 'chase';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 13);
  ctx.scale(dir, 1);
  const swing = Math.sin(walkT) * 4;
  // Boots and legs
  ctx.fillStyle = '#3c5a8a';
  ctx.fillRect(-7 + swing * 0.5, 0, 6, 10);
  ctx.fillRect(1 - swing * 0.5, 0, 6, 10);
  ctx.fillStyle = C.darkBrown;
  ctx.fillRect(-8 + swing * 0.5, 9, 8, 4);
  ctx.fillRect(0 - swing * 0.5, 9, 8, 4);
  // Plaid shirt body
  ctx.fillStyle = '#b8322a';
  ctx.beginPath();
  ctx.roundRect(-10, -20, 20, 22, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,10,10,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = -6; i <= 6; i += 6) { ctx.moveTo(i, -20); ctx.lineTo(i, 2); }
  ctx.moveTo(-10, -12); ctx.lineTo(10, -12);
  ctx.stroke();
  // Overalls bib
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(-7, -12, 14, 14);
  ctx.fillRect(-7, -18, 3, 7);
  ctx.fillRect(4, -18, 3, 7);
  ctx.fillStyle = C.gold;
  ctx.fillRect(-6, -12, 2, 2);
  ctx.fillRect(4, -12, 2, 2);
  // Arm with carving knife
  ctx.save();
  ctx.translate(8, -14);
  ctx.rotate(chasing ? -1.2 + Math.sin(walkT * 2) * 0.3 : 0.6);
  ctx.fillStyle = '#b8322a';
  ctx.fillRect(-2, 0, 5, 11);
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(0.5, 12, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.darkBrown;
  ctx.fillRect(-1, 13, 3, 5);
  ctx.fillStyle = C.steel;
  ctx.beginPath();
  ctx.moveTo(-1.5, 18); ctx.lineTo(2.5, 18); ctx.lineTo(1.5, 33); ctx.lineTo(-1.5, 28); ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Head, beard, nose
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(0, -27, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a8a8a';
  ctx.beginPath(); ctx.ellipse(1, -21, 7, 4, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#e39a7a';
  ctx.beginPath(); ctx.arc(7, -26, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(3.5, -29, 1.3, 0, Math.PI * 2); ctx.fill();
  if (chasing) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -33); ctx.lineTo(6, -31); ctx.stroke();
  }
  // Straw hat
  ctx.fillStyle = C.hay;
  ctx.beginPath(); ctx.ellipse(0, -33, 14, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-7, -42, 14, 9, 3); ctx.fill();
  ctx.fillStyle = C.red;
  ctx.fillRect(-7, -36, 14, 2.5);
  ctx.restore();
}

// The guard dog: a scruffy brown-and-white mutt with a red collar; mouth open when barking.
export function drawDog(ctx, x, y, opts = {}) {
  const { facing = 0, walkT = 0, barking = false, eating = false, scale = 1 } = opts;
  const dir = Math.cos(facing) < -0.01 ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * dir, scale);
  ctx.fillStyle = 'rgba(43,26,18,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 9, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
  const step = Math.sin(walkT) * 3;
  ctx.fillStyle = '#6b3f1f';
  ctx.fillRect(-9 + step, 2, 3, 7); ctx.fillRect(5 - step, 2, 3, 7);
  // Wagging tail
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const wag = Math.sin(walkT * 3 + (barking ? 0 : 1)) * 0.6;
  ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-16, -8 + wag * 6); ctx.stroke();
  // Body with a white patch
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath(); ctx.ellipse(0, 0, 12, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3e3c3';
  ctx.beginPath(); ctx.ellipse(-2, 2, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  // Head, snout, ear, collar
  const headY = eating ? 2 : -6;
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath(); ctx.arc(11, headY, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3e3c3';
  ctx.beginPath(); ctx.ellipse(16, headY + 2, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(19.5, headY + 1, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, headY - 2, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c17';
  ctx.beginPath(); ctx.ellipse(8, headY - 1, 2.5, 5, 0.3, 0, Math.PI * 2); ctx.fill();
  if (barking) {
    ctx.fillStyle = '#c2491d';
    ctx.beginPath(); ctx.moveTo(14, headY + 4); ctx.lineTo(20, headY + 5); ctx.lineTo(15, headY + 8); ctx.fill();
  }
  ctx.fillStyle = C.red;
  ctx.fillRect(5, headY + 3, 4, 4);
  ctx.restore();
}

export function drawKennel(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#a8703f';
  ctx.fillRect(-13, -6, 26, 18);
  ctx.fillStyle = '#9c2f22';
  ctx.beginPath(); ctx.moveTo(-16, -5); ctx.lineTo(0, -17); ctx.lineTo(16, -5); ctx.fill();
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath(); ctx.arc(0, 6, 6, Math.PI, 0); ctx.fillRect(-6, 6, 12, 6); ctx.fill();
  ctx.restore();
}

// rank 1 bronze, 2 silver, 3 gold; 0 draws an empty slot.
export function drawMedal(ctx, x, y, rank, scale = 1) {
  const colors = [['#5a3a26', '#4a2c17'], ['#d08a4a', '#9a5a26'], ['#dfe3ea', '#9aa0a8'], ['#ffd34d', '#c9971c']];
  const [face, rim] = colors[rank] || colors[0];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (rank > 0) {
    ctx.fillStyle = C.red;
    ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(-1, -4); ctx.lineTo(-9, -4); ctx.fill();
    ctx.fillStyle = '#4a6fa5';
    ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(1, -4); ctx.lineTo(9, -4); ctx.fill();
  }
  ctx.fillStyle = rim;
  ctx.beginPath(); ctx.arc(0, 2, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(0, 2, 6.5, 0, Math.PI * 2); ctx.fill();
  if (rank > 0) {
    ctx.fillStyle = rim;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 2 : 4.5;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(Math.cos(a) * r, 2 + Math.sin(a) * r);
    }
    ctx.fill();
  }
  ctx.restore();
}

export function drawMark(ctx, x, y, mark, t) {
  const bob = Math.sin(t * 10) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = mark === '!' ? '#d7263d' : '#ffc93c';
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = mark === '!' ? '#fff' : C.ink;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mark, 0, 1);
  ctx.restore();
}

export function drawKnife(ctx, x, y, dir, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.fillStyle = 'rgba(43,26,18,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 9, 14, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-22, -3); ctx.lineTo(-30, -3);
  ctx.moveTo(-20, 3); ctx.lineTo(-27, 3);
  ctx.stroke();
  ctx.fillStyle = C.darkBrown;
  ctx.beginPath(); ctx.roundRect(-16, -3, 10, 6, 2); ctx.fill();
  ctx.fillStyle = C.steel;
  ctx.beginPath();
  ctx.moveTo(-6, -4); ctx.lineTo(14, -2); ctx.lineTo(17, 0); ctx.lineTo(14, 3); ctx.lineTo(-6, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(-4, -3, 16, 1.2);
  ctx.restore();
}

export function drawCorn(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#7da23a';
  ctx.beginPath(); ctx.ellipse(-3, 4, 3, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(3, 4, 3, 8, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.ellipse(0, -2, 4.5, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a81a';
  for (let ky = -8; ky <= 4; ky += 3) {
    for (let kx = -2; kx <= 2; kx += 2.5) ctx.fillRect(kx - 0.6, ky, 1.2, 1.4);
  }
  ctx.restore();
}

// An oven seen from above-front. heat 0..1 makes the door window glow.
export function drawOven(ctx, x, y, heat, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4b4f57';
  ctx.beginPath(); ctx.roundRect(-15, -15, 30, 30, 4); ctx.fill();
  ctx.fillStyle = '#6c717b';
  ctx.fillRect(-13, -13, 26, 6);
  ctx.fillStyle = C.gold;
  for (let i = -8; i <= 8; i += 8) { ctx.beginPath(); ctx.arc(i, -10, 1.8, 0, Math.PI * 2); ctx.fill(); }
  const glow = Math.min(1, Math.max(0, heat));
  ctx.fillStyle = `rgb(${60 + 195 * glow},${30 + 110 * glow},${20})`;
  ctx.beginPath(); ctx.roundRect(-11, -4, 22, 15, 3); ctx.fill();
  ctx.strokeStyle = '#2b2e33';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c9ccd2';
  ctx.fillRect(-9, -6, 18, 2);
  ctx.restore();
}

export function drawFlame(ctx, x, y, size, t) {
  const flick = Math.sin(t * 30 + x) * 0.15 + 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(242,140,40,0.85)';
  ctx.beginPath(); ctx.arc(0, 0, size * 0.55 * flick, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,201,60,0.95)';
  ctx.beginPath(); ctx.arc(0, 0, size * 0.33 * flick, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,220,0.9)';
  ctx.beginPath(); ctx.arc(0, 0, size * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFeather(ctx, x, y, spin, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, 2.2, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
