// The player: a turkey that runs, dashes, jumps low fences, hides in hay and throws corn decoys.
import {
  COLS, ROWS, TURKEY_RADIUS, TURKEY_SPEED, MUD_FACTOR,
  DASH_SPEED, DASH_TIME, DASH_COOLDOWN, JUMP_TIME, THROW_RANGE,
} from './config.js';
import { tileAt, blocksMove, moveBody } from './terrain.js';
import { addText, addFeathers, addStraw, addDust } from './effects.js';
import { screenToTile } from './camera.js';

const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

export function createTurkey(start) {
  return {
    x: start.x, y: start.y, facing: 0, moving: false, hidden: false,
    air: 0, dashT: 0, dashCd: 0, dashDx: 0, dashDy: 0, invuln: 0, walkT: 0,
  };
}

function readMoveInput(input) {
  let ix = 0;
  let iy = 0;
  if (input.isDown('KeyA') || input.isDown('ArrowLeft')) ix -= 1;
  if (input.isDown('KeyD') || input.isDown('ArrowRight')) ix += 1;
  if (input.isDown('KeyW') || input.isDown('ArrowUp')) iy -= 1;
  if (input.isDown('KeyS') || input.isDown('ArrowDown')) iy += 1;
  const len = Math.hypot(ix, iy);
  return len > 0 ? { x: ix / len, y: iy / len, len } : { x: 0, y: 0, len: 0 };
}

function landBesideFence(level, t) {
  const ahead = [Math.round(Math.cos(t.facing)), Math.round(Math.sin(t.facing))];
  const options = [ahead, [-ahead[0], -ahead[1]], [0, 1], [0, -1], [1, 0], [-1, 0]];
  const tx = Math.floor(t.x);
  const ty = Math.floor(t.y);
  for (const [dx, dy] of options) {
    if ((dx || dy) && !blocksMove(tileAt(level, tx + dx + 0.5, ty + dy + 0.5), false)) {
      t.x = tx + dx + 0.5;
      t.y = ty + dy + 0.5;
      return;
    }
  }
}

function toggleHiding(stage, input, events) {
  const t = stage.turkey;
  if (t.hidden) {
    if (input.wasPressed('KeyE') || input.anyPressed(MOVE_KEYS)) {
      t.hidden = false;
      addStraw(stage, t.x, t.y, 8);
      events.push({ type: 'hide' });
    }
    return t.hidden;
  }
  if (input.wasPressed('KeyE') && t.air <= 0 && tileAt(stage.level, t.x, t.y) === 'H') {
    t.hidden = true;
    t.dashT = 0;
    t.x = Math.floor(t.x) + 0.5;
    t.y = Math.floor(t.y) + 0.5;
    addStraw(stage, t.x, t.y, 14);
    addText(stage, t.x, t.y - 0.9, 'Hidden!', '#9fd36a', 15);
    events.push({ type: 'hide' });
  }
  return t.hidden;
}

function throwCorn(stage, run, input, events) {
  const t = stage.turkey;
  if (!input.mouse.clicked || run.corn <= 0 || t.hidden) return;
  const aim = screenToTile(stage.camera, input.mouse.x, input.mouse.y);
  let tx = aim.x;
  let ty = aim.y;
  const dx = tx - t.x;
  const dy = ty - t.y;
  const d = Math.hypot(dx, dy);
  if (d > THROW_RANGE) {
    tx = t.x + (dx / d) * THROW_RANGE;
    ty = t.y + (dy / d) * THROW_RANGE;
  }
  tx = Math.min(COLS - 0.5, Math.max(0.5, tx));
  ty = Math.min(ROWS - 0.5, Math.max(0.5, ty));
  run.corn--;
  stage.decoys.push({ x0: t.x, y0: t.y, x: tx, y: ty, flight: 0, dur: 0.45, landed: false, life: 7, eaten: false });
  events.push({ type: 'throw' });
}

export function updateTurkey(stage, run, input, dt, events) {
  const t = stage.turkey;
  const level = stage.level;
  t.invuln = Math.max(0, t.invuln - dt);
  t.dashCd = Math.max(0, t.dashCd - dt);
  if (toggleHiding(stage, input, events)) return;

  if (t.air > 0) {
    t.air = Math.max(0, t.air - dt);
    // Never land on top of a fence: hop down onto the nearest open side, ahead first.
    if (t.air === 0 && blocksMove(tileAt(level, t.x, t.y), false)) landBesideFence(level, t);
  } else if (input.wasPressed('Space')) {
    t.air = JUMP_TIME;
    events.push({ type: 'jump' });
  }

  const move = readMoveInput(input);
  if ((input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight')) && t.dashCd === 0 && move.len > 0) {
    t.dashT = DASH_TIME;
    t.dashCd = DASH_COOLDOWN;
    t.dashDx = move.x;
    t.dashDy = move.y;
    addFeathers(stage, t.x, t.y, 5);
    events.push({ type: 'dash' });
  }

  let speed = TURKEY_SPEED;
  if (t.air <= 0 && tileAt(level, t.x, t.y) === 'M') speed *= MUD_FACTOR;
  let vx = move.x * speed;
  let vy = move.y * speed;
  if (t.dashT > 0) {
    t.dashT -= dt;
    vx = t.dashDx * DASH_SPEED;
    vy = t.dashDy * DASH_SPEED;
  }
  t.moving = vx !== 0 || vy !== 0;
  if (t.moving) {
    t.facing = Math.atan2(vy, vx);
    t.walkT += dt * Math.hypot(vx, vy) * 2.5;
    moveBody(level, t, vx * dt, vy * dt, TURKEY_RADIUS, t.air > 0);
    t.dustT = (t.dustT || 0) - dt;
    if (t.air <= 0 && t.dustT <= 0) {
      addDust(stage, t.x, t.y, t.dashT > 0);
      t.dustT = t.dashT > 0 ? 0.03 : 0.14;
    }
  }

  throwCorn(stage, run, input, events);

  for (const corn of level.corn) {
    if (!corn.taken && Math.hypot(corn.x - t.x, corn.y - t.y) < 0.6) {
      corn.taken = true;
      run.corn++;
      run.score += 10;
      addText(stage, corn.x, corn.y - 0.5, '+10 corn', '#ffc93c', 16);
      events.push({ type: 'pickup' });
    }
  }

  if (Math.hypot(level.exit.x - t.x, level.exit.y - t.y) < 0.6) stage.cleared = true;
}
