// Kitchen dangers: carving knives sliding on rails and ovens that blast flames on a timer.
import { tileAt, blocksSight } from './terrain.js';
import { addEmber, addSmoke } from './effects.js';

const NEAR_MISS_DIST = 0.8;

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
    const d = Math.hypot(k.x - t.x, k.y - t.y);
    if (!t.hidden && t.air <= 0 && d < 0.55) {
      events.push({ type: 'hit', cause: 'knife' });
    }
    // Jumping right over a knife is rewarded once per jump.
    k.missCd = Math.max(0, (k.missCd || 0) - dt);
    if (t.air > 0 && d < NEAR_MISS_DIST && k.missCd === 0) {
      k.missCd = 1;
      events.push({ type: 'nearmiss', x: t.x, y: t.y });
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
    const cells = flameCells(stage.level, oven);
    if (heat.firing) {
      for (const c of cells) if (Math.random() < 0.2) addEmber(stage, c.x + 0.5, c.y + 0.5);
      if (Math.random() < 0.12) addSmoke(stage, oven.tx + 0.5, oven.ty);
    } else if (Math.random() < 0.015) {
      addSmoke(stage, oven.tx + 0.5, oven.ty);
    }
    if (!heat.firing || t.hidden) continue;
    const tx = Math.floor(t.x);
    const ty = Math.floor(t.y);
    if (cells.some((c) => c.x === tx && c.y === ty)) {
      events.push({ type: 'hit', cause: 'oven' });
    }
  }
}
