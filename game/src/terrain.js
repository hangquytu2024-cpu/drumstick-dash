// Grid queries: what stands on a tile, collision, line of sight and the farmer's path finding.
import { COLS, ROWS } from './config.js';

export function tileAt(level, x, y) {
  const row = level.grid[Math.floor(y)];
  return (row && row[Math.floor(x)]) || '#';
}

export function blocksMove(tile, airborne) {
  return tile === '#' || tile === 'O' || (tile === 'L' && !airborne);
}

export function blocksSight(tile) {
  return tile === '#' || tile === 'O';
}

function collides(level, x, y, r, airborne) {
  return (
    blocksMove(tileAt(level, x - r, y - r), airborne) ||
    blocksMove(tileAt(level, x + r, y - r), airborne) ||
    blocksMove(tileAt(level, x - r, y + r), airborne) ||
    blocksMove(tileAt(level, x + r, y + r), airborne)
  );
}

// Moves a body one axis at a time so it slides along walls instead of sticking.
export function moveBody(level, body, dx, dy, r, airborne) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
  if (!collides(level, body.x + dx, body.y, r, airborne)) body.x += dx;
  if (!collides(level, body.x, body.y + dy, r, airborne)) body.y += dy;
}

export function hasLineOfSight(level, x0, y0, x1, y1) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.ceil(dist / 0.15);
  for (let i = 1; i < steps; i++) {
    const f = i / steps;
    if (blocksSight(tileAt(level, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f))) return false;
  }
  return true;
}

export function castRay(level, x, y, angle, range) {
  const cx = Math.cos(angle);
  const cy = Math.sin(angle);
  for (let d = 0; d < range; d += 0.1) {
    if (blocksSight(tileAt(level, x + cx * d, y + cy * d))) return d;
  }
  return range;
}

// Breadth-first search over tiles the farmer can walk. Returns the centre of the next tile to step
// to, heading for the goal or, if it is out of reach, the reachable tile closest to it.
export function nextStepToward(level, fromX, fromY, toX, toY) {
  const sx = Math.floor(fromX);
  const sy = Math.floor(fromY);
  const gx = Math.min(COLS - 1, Math.max(0, Math.floor(toX)));
  const gy = Math.min(ROWS - 1, Math.max(0, Math.floor(toY)));
  if (sx === gx && sy === gy) return { x: toX, y: toY };
  const parent = new Map();
  const startKey = sy * COLS + sx;
  parent.set(startKey, -1);
  const queue = [startKey];
  let best = startKey;
  let bestDist = Infinity;
  for (let qi = 0; qi < queue.length; qi++) {
    const key = queue[qi];
    const x = key % COLS;
    const y = (key - x) / COLS;
    const d = Math.abs(x - gx) + Math.abs(y - gy);
    if (d < bestDist) {
      bestDist = d;
      best = key;
      if (d === 0) break;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const nk = ny * COLS + nx;
      if (parent.has(nk) || blocksMove(level.grid[ny][nx], false)) continue;
      parent.set(nk, key);
      queue.push(nk);
    }
  }
  if (best === startKey) return null;
  let step = best;
  while (parent.get(step) !== startKey) step = parent.get(step);
  const x = step % COLS;
  return { x: x + 0.5, y: (step - x) / COLS + 0.5 };
}
