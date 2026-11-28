// Draws a stage: themed terrain (cached), the farmers' vision cones, hazards, pickups and actors.
import { TILE, COLS, ROWS, HUD_H, WIDTH, PALETTE as C } from './config.js';
import { createRandom } from './random.js';
import { castRay } from './terrain.js';
import { applyCamera } from './camera.js';
import { CONE_HALF } from './farmer.js';
import { ovenHeat, flameCells } from './hazards.js';
import {
  drawTurkey, drawFarmer, drawMark, drawKnife, drawCorn, drawOven, drawFlame, drawFeather, drawDog, drawKennel,
} from './sprites.js';

const THEMES = {
  farm: { floorA: C.grass, floorB: C.grassDark, wall: 'fence', hide: 'hay', low: 'picket', mud: C.mud },
  barn: { floorA: C.plank, floorB: C.plankDark, wall: 'beam', hide: 'hay', low: 'crate', mud: C.mud },
  kitchen: { floorA: C.tileA, floorB: C.tileB, wall: 'counter', hide: 'table', low: 'stool', mud: '#8a4f22' },
};

function drawFloor(g, theme, x, y, rnd) {
  const px = x * TILE;
  const py = y * TILE;
  if (theme === THEMES.kitchen) {
    g.fillStyle = (x + y) % 2 ? theme.floorA : theme.floorB;
    g.fillRect(px, py, TILE, TILE);
    return;
  }
  g.fillStyle = theme.floorA;
  g.fillRect(px, py, TILE, TILE);
  if (theme === THEMES.barn) {
    g.fillStyle = theme.floorB;
    g.fillRect(px, py + (x % 2 ? 0 : 16), TILE, 1.5);
    g.fillRect(px + 31, py, 1, TILE);
    if (rnd() < 0.25) {
      g.fillStyle = C.hay;
      g.fillRect(px + rnd() * 24, py + rnd() * 24, 7, 1.5);
    }
    return;
  }
  g.fillStyle = theme.floorB;
  for (let i = 0; i < 3; i++) {
    const gx = px + rnd() * 28;
    const gy = py + rnd() * 28;
    g.fillRect(gx, gy, 1.5, 4);
    g.fillRect(gx + 2.5, gy + 1, 1.5, 3);
  }
  if (rnd() < 0.08) {
    g.fillStyle = [C.orange, C.rust, C.gold][Math.floor(rnd() * 3)];
    g.beginPath();
    g.ellipse(px + 8 + rnd() * 16, py + 8 + rnd() * 16, 4, 2, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
}

function drawWall(g, theme, x, y) {
  const px = x * TILE;
  const py = y * TILE;
  if (theme.wall === 'fence') {
    g.fillStyle = C.grassDark;
    g.fillRect(px, py, TILE, TILE);
    g.fillStyle = C.plank;
    g.fillRect(px, py + 8, TILE, 5);
    g.fillRect(px, py + 20, TILE, 5);
    g.fillStyle = C.plankDark;
    g.fillRect(px + 12, py + 2, 8, 28);
    g.fillStyle = C.darkBrown;
    g.fillRect(px + 12, py + 2, 8, 3);
  } else if (theme.wall === 'beam') {
    g.fillStyle = '#5a3418';
    g.fillRect(px, py, TILE, TILE);
    g.fillStyle = '#6e4220';
    g.fillRect(px + 2, py + 2, 13, 28);
    g.fillRect(px + 17, py + 2, 13, 28);
    g.fillStyle = '#3d220f';
    g.fillRect(px + 7, py + 6, 2, 2);
    g.fillRect(px + 23, py + 22, 2, 2);
  } else {
    g.fillStyle = C.counter;
    g.fillRect(px, py, TILE, TILE);
    g.fillStyle = '#e9dcc6';
    g.fillRect(px, py, TILE, 10);
    g.fillStyle = '#7c4826';
    g.fillRect(px + 4, py + 15, 24, 2);
    g.fillStyle = C.gold;
    g.fillRect(px + 14, py + 19, 4, 2);
  }
}

function drawHide(g, theme, x, y) {
  const px = x * TILE;
  const py = y * TILE;
  if (theme.hide === 'hay') {
    g.fillStyle = C.hayDark;
    g.beginPath(); g.roundRect(px + 1, py + 3, 30, 27, 6); g.fill();
    g.fillStyle = C.hay;
    g.beginPath(); g.roundRect(px + 2, py + 2, 28, 24, 6); g.fill();
    g.strokeStyle = C.hayDark;
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 6; i < 28; i += 5) { g.moveTo(px + i, py + 5); g.lineTo(px + i - 3, py + 22); }
    g.stroke();
    g.fillStyle = '#a0522d';
    g.fillRect(px + 2, py + 11, 28, 2.5);
  } else {
    g.fillStyle = '#6e3f1e';
    g.fillRect(px + 3, py + 4, 26, 26);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? '#fff3dc' : '#d7263d';
        g.fillRect(px + 1 + i * 7.5, py + 1 + j * 6, 7.5, 6);
      }
    }
    g.fillStyle = 'rgba(0,0,0,0.15)';
    g.fillRect(px + 1, py + 25, 30, 5);
  }
}

function drawLow(g, theme, x, y) {
  const px = x * TILE;
  const py = y * TILE;
  g.fillStyle = 'rgba(43,26,18,0.25)';
  g.fillRect(px, py + 24, TILE, 6);
  if (theme.low === 'picket') {
    g.fillStyle = C.cream;
    for (let i = 2; i < 32; i += 8) {
      g.beginPath();
      g.moveTo(px + i, py + 26); g.lineTo(px + i, py + 12); g.lineTo(px + i + 2.5, py + 8);
      g.lineTo(px + i + 5, py + 12); g.lineTo(px + i + 5, py + 26); g.fill();
    }
    g.fillRect(px, py + 16, TILE, 3);
  } else if (theme.low === 'crate') {
    g.fillStyle = C.plank;
    g.fillRect(px + 2, py + 8, 28, 20);
    g.strokeStyle = C.plankDark;
    g.lineWidth = 2;
    g.strokeRect(px + 2, py + 8, 28, 20);
    g.beginPath(); g.moveTo(px + 2, py + 8); g.lineTo(px + 30, py + 28); g.stroke();
  } else {
    g.fillStyle = '#a8703f';
    g.fillRect(px + 3, py + 10, 26, 7);
    g.fillStyle = '#80522b';
    g.fillRect(px + 5, py + 17, 3, 10);
    g.fillRect(px + 24, py + 17, 3, 10);
  }
}

function drawMud(g, theme, x, y, rnd) {
  const px = x * TILE;
  const py = y * TILE;
  g.fillStyle = theme.mud;
  g.beginPath();
  g.ellipse(px + 16, py + 16, 17, 14, rnd(), 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.15)';
  g.beginPath(); g.ellipse(px + 11, py + 11, 4, 2, 0, 0, Math.PI * 2); g.fill();
}

function drawExitBase(g, theme, x, y) {
  const px = x * TILE;
  const py = y * TILE;
  g.fillStyle = theme === THEMES.kitchen ? '#5b3a1e' : '#3f6b2a';
  g.fillRect(px, py, TILE, TILE);
  g.fillStyle = '#2f5220';
  g.beginPath(); g.arc(px + 8, py + 10, 7, 0, Math.PI * 2); g.arc(px + 22, py + 18, 8, 0, Math.PI * 2); g.fill();
}

// Builds the static terrain once per stage on an offscreen canvas.
export function buildTerrain(stage) {
  const canvas = document.createElement('canvas');
  canvas.width = COLS * TILE;
  canvas.height = ROWS * TILE;
  const g = canvas.getContext('2d');
  const theme = THEMES[stage.def.theme];
  const rnd = createRandom(stage.index * 97 + 13);
  const grid = stage.level.grid;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) drawFloor(g, theme, x, y, rnd);
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = grid[y][x];
      if (t === 'M') drawMud(g, theme, x, y, rnd);
      if (t === 'E') drawExitBase(g, theme, x, y);
    }
  }
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = grid[y][x];
      if (t === '#') drawWall(g, theme, x, y);
      if (t === 'H') drawHide(g, theme, x, y);
      if (t === 'L') drawLow(g, theme, x, y);
    }
  }
  return canvas;
}

function drawVisionCone(ctx, stage, f) {
  const range = stage.def.visionRange;
  const pts = [];
  const rays = 28;
  for (let i = 0; i <= rays; i++) {
    const a = f.facing - CONE_HALF + (i / rays) * CONE_HALF * 2;
    const d = castRay(stage.level, f.x, f.y, a, range);
    pts.push([(f.x + Math.cos(a) * d) * TILE, (f.y + Math.sin(a) * d) * TILE]);
  }
  const colors = { patrol: 'rgba(255,236,150,0.28)', search: 'rgba(255,170,60,0.33)', chase: 'rgba(255,60,50,0.33)' };
  ctx.fillStyle = colors[f.state] || colors.patrol;
  ctx.beginPath();
  ctx.moveTo(f.x * TILE, f.y * TILE);
  for (const [px, py] of pts) ctx.lineTo(px, py);
  ctx.closePath();
  ctx.fill();
}

function drawExitSign(ctx, exit, time) {
  const px = exit.x * TILE;
  const py = exit.y * TILE;
  const pulse = 1 + Math.sin(time * 5) * 0.12;
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(255,201,60,0.35)';
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc93c';
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-20, -30, 40, 14, 4);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', 0, -19.5);
  ctx.restore();
}

function drawParticle(ctx, p) {
  const px = p.x * TILE;
  const py = p.y * TILE;
  const fade = Math.max(0, Math.min(1, p.life / p.max));
  if (p.kind === 'feather') return drawFeather(ctx, px, py, p.spin, p.color);
  ctx.globalAlpha = fade;
  if (p.kind === 'dust' || p.kind === 'smoke') {
    ctx.globalAlpha = fade * (p.kind === 'smoke' ? 0.35 : 0.55);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(px, py, p.size * (1.8 - fade), 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === 'straw') {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(p.spin) * 4, py - Math.sin(p.spin) * 4);
    ctx.lineTo(px + Math.cos(p.spin) * 4, py + Math.sin(p.spin) * 4);
    ctx.stroke();
  } else if (p.kind === 'ember') {
    ctx.fillStyle = p.color;
    ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
  } else if (p.kind === 'ring') {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 4 * fade;
    ctx.beginPath(); ctx.arc(px, py, 10 + (1 - fade) * 40, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Ambient life per theme: drifting leaves outdoors, dust motes in the barn, steam in the kitchen.
function drawAmbience(ctx, stage, time) {
  const theme = stage.def.theme;
  const rnd = createRandom(stage.index * 31 + 5);
  const count = theme === 'kitchen' ? 10 : 22;
  for (let i = 0; i < count; i++) {
    const sx = rnd() * WIDTH;
    const sy = rnd() * ROWS * TILE;
    const speed = 12 + rnd() * 18;
    if (theme === 'farm') {
      const x = (sx + time * speed) % WIDTH;
      const y = (sy + time * speed * 0.6 + Math.sin(time + i) * 10) % (ROWS * TILE);
      ctx.fillStyle = [C.orange, C.rust, C.gold, C.red][i % 4];
      ctx.beginPath(); ctx.ellipse(x, y, 5, 2.5, time * 2 + i, 0, Math.PI * 2); ctx.fill();
    } else if (theme === 'barn') {
      ctx.fillStyle = 'rgba(255,236,170,0.5)';
      const x = sx + Math.sin(time * 0.5 + i) * 20;
      const y = sy + Math.cos(time * 0.4 + i) * 14;
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    } else {
      const y = sy - ((time * speed) % 60);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath(); ctx.arc(sx + Math.sin(time + i) * 6, y, 6 + ((time * speed) % 60) / 8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// Red pulsing edges while the farmer is on your tail.
function drawDangerVignette(ctx, stage) {
  if (!stage.farmers.some((f) => f.state === 'chase')) return;
  const pulse = 0.25 + 0.15 * Math.sin(stage.time * 9) ** 2;
  const mapH = ROWS * TILE;
  const g = ctx.createRadialGradient(WIDTH / 2, HUD_H + mapH / 2, mapH * 0.35, WIDTH / 2, HUD_H + mapH / 2, WIDTH * 0.62);
  g.addColorStop(0, 'rgba(215,38,61,0)');
  g.addColorStop(1, `rgba(215,38,61,${pulse})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, HUD_H, WIDTH, mapH);
}

export function drawStage(ctx, stage, terrain) {
  const time = stage.time;
  ctx.save();
  const shakeAmt = stage.shake > 0 ? stage.shake * 10 : 0;
  ctx.translate(Math.sin(time * 70) * shakeAmt, Math.cos(time * 63) * shakeAmt);
  applyCamera(ctx, stage.camera);
  ctx.drawImage(terrain, 0, 0);
  drawExitSign(ctx, stage.level.exit, time);

  for (const oven of stage.ovens) {
    const heat = ovenHeat(oven, time, stage.def.ovenPeriod);
    const glow = heat.firing ? 1 : heat.warming ? (heat.phase - (stage.def.ovenPeriod - 0.8)) / 0.8 : 0.1;
    if (heat.warming) {
      ctx.fillStyle = `rgba(255,120,40,${0.15 + 0.2 * Math.sin(time * 30) ** 2})`;
      for (const c of flameCells(stage.level, oven)) ctx.fillRect(c.x * TILE + 2, c.y * TILE + 2, TILE - 4, TILE - 4);
    }
    drawOven(ctx, (oven.tx + 0.5) * TILE, (oven.ty + 0.5) * TILE, glow);
    if (heat.firing) {
      for (const c of flameCells(stage.level, oven)) drawFlame(ctx, (c.x + 0.5) * TILE, (c.y + 0.5) * TILE, TILE * 1.1, time);
    }
  }

  for (const corn of stage.level.corn) {
    if (!corn.taken) drawCorn(ctx, corn.x * TILE, corn.y * TILE + Math.sin(time * 4 + corn.x) * 2);
  }
  for (const d of stage.decoys) {
    const f = d.landed ? 1 : d.flight / d.dur;
    const x = d.x0 + (d.x - d.x0) * f;
    const y = d.y0 + (d.y - d.y0) * f - Math.sin(f * Math.PI) * 1.2;
    drawCorn(ctx, x * TILE, y * TILE, 0.8);
    if (d.landed) {
      ctx.strokeStyle = `rgba(255,201,60,${0.6 * (Math.sin(time * 8) * 0.5 + 0.5)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x * TILE, y * TILE, 14 + ((time * 20) % 10), 0, Math.PI * 2); ctx.stroke();
    }
  }
  for (const f of stage.farmers) drawVisionCone(ctx, stage, f);
  for (const k of stage.knives) drawKnife(ctx, k.x * TILE, k.y * TILE, k.dir);
  for (const d of stage.dogs) {
    drawKennel(ctx, d.home.x * TILE, d.home.y * TILE);
    ctx.strokeStyle = '#6c717b';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.beginPath(); ctx.moveTo(d.home.x * TILE, d.home.y * TILE + 6); ctx.lineTo(d.x * TILE + 4, d.y * TILE - 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  const t = stage.turkey;
  const actors = [
    ...stage.dogs.map((d) => ({
      y: d.y,
      draw: () => drawDog(ctx, d.x * TILE, d.y * TILE, { facing: d.facing, walkT: d.walkT + (d.barkT > 0 ? stage.time * 20 : 0), barking: d.barkT > 0, eating: d.eatT > 0 }),
    })),
    ...stage.farmers.map((f) => ({ y: f.y, draw: () => drawFarmer(ctx, f.x * TILE, f.y * TILE, f) })),
    { y: t.y, draw: () => drawPlayer(ctx, stage) },
  ].sort((a, b) => a.y - b.y);
  actors.forEach((a) => a.draw());
  for (const f of stage.farmers) if (f.markT > 0 && f.mark) drawMark(ctx, f.x * TILE, f.y * TILE - 56, f.mark, time);

  for (const p of stage.particles) drawParticle(ctx, p);
  drawAmbience(ctx, stage, time);
  ctx.textAlign = 'center';
  for (const txt of stage.texts) {
    ctx.globalAlpha = Math.min(1, txt.life * 2);
    ctx.font = `bold ${txt.size}px sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.ink;
    ctx.strokeText(txt.text, txt.x * TILE, txt.y * TILE);
    ctx.fillStyle = txt.color;
    ctx.fillText(txt.text, txt.x * TILE, txt.y * TILE);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawDangerVignette(ctx, stage);
  if (stage.flash > 0) {
    ctx.fillStyle = `rgba(215,38,61,${stage.flash})`;
    ctx.fillRect(0, HUD_H, WIDTH, ROWS * TILE);
  }
}

function drawPlayer(ctx, stage) {
  const t = stage.turkey;
  const px = t.x * TILE;
  const py = t.y * TILE;
  if (t.hidden) {
    // Only a pair of eyes and a few tail tips peek out of the hiding spot.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(px - 4, py - 2, 3, 0, Math.PI * 2); ctx.arc(px + 4, py - 2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.ink;
    const look = Math.sin(stage.time * 2) * 1.2;
    ctx.beginPath(); ctx.arc(px - 4 + look, py - 2, 1.4, 0, Math.PI * 2); ctx.arc(px + 4 + look, py - 2, 1.4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const lift = t.air > 0 ? Math.sin((t.air / 0.5) * Math.PI) * 14 : 0;
  const blink = t.invuln > 0 && Math.floor(stage.time * 12) % 2 === 0;
  const scared = stage.farmers.some((f) => f.state === 'chase');
  drawTurkey(ctx, px, py, { facing: t.facing, walkT: t.walkT, lift, blink, scared });
  if (t.dashT > 0) {
    ctx.strokeStyle = 'rgba(255,243,220,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = -1; i <= 1; i++) {
      ctx.moveTo(px - t.dashDx * 14, py + i * 6);
      ctx.lineTo(px - t.dashDx * 30, py + i * 6 - t.dashDy * 16);
    }
    ctx.stroke();
  }
}
