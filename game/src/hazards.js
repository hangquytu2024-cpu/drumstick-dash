// Kitchen dangers: carving knives sliding on rails and ovens that blast flames on a timer.
import { tileAt, blocksSight } from './terrain.js';

const FLAME_TIME = 1.0;
const WARM_TIME = 0.8;
const FLAME_REACH = 3;

export function createKnife(spawn, speed) {
  return { x: spawn.x, y: spawn.y, dir: 1, speed };
}

export function updateKnives(stage, dt, events) {
  const t = stage.turkey;
  for (const k of stage.knives) {
    const nx = k.x + k.dir * k.speed * dt;
    if (blocksSight(tileAt(stage.level, nx + k.dir * 0.45, k.y))) k.dir *= -1;
    else k.x = nx;
    if (!t.hidden && t.air <= 0 && Math.hypot(k.x - t.x, k.y - t.y) < 0.55) {
      events.push({ type: 'hit', cause: 'knife' });
    }
  }
}

export function ovenHeat(oven, time, period) {
  const phase = (((time + oven.offset) % period) + period) % period;
  return { firing: phase < FLAME_TIME, warming: phase > period - WARM_TIME, phase };
}

// The tiles an oven's flame reaches, stopping at the first wall.
export function flameCells(level, oven) {
  const cells = [];
  for (let i = 1; i <= FLAME_REACH; i++) {
    const x = oven.tx + oven.dx * i;
    const y = oven.ty + oven.dy * i;
    if (blocksSight(tileAt(level, x + 0.5, y + 0.5))) break;
    cells.push({ x, y });
  }
  return cells;
}

export function updateOvens(stage, events) {
  const t = stage.turkey;
  for (const oven of stage.ovens) {
    const heat = ovenHeat(oven, stage.time, stage.def.ovenPeriod);
    if (heat.firing && !oven.wasFiring) {
      const near = Math.hypot(oven.tx + 0.5 - t.x, oven.ty + 0.5 - t.y) < 7;
      if (near) events.push({ type: 'flame' });
    }
    oven.wasFiring = heat.firing;
    if (!heat.firing || t.hidden) continue;
    const tx = Math.floor(t.x);
    const ty = Math.floor(t.y);
    if (flameCells(stage.level, oven).some((c) => c.x === tx && c.y === ty)) {
      events.push({ type: 'hit', cause: 'oven' });
    }
  }
}
