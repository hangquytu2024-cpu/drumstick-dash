// The farmer's brain: patrol, grow suspicious, chase, search where the turkey was last seen,
// fall for corn decoys, and check the hay bale he saw the turkey dive into.
import { CATCH_DIST, LOSE_SIGHT_TIME, SEARCH_TIME, DECOY_HEAR_RANGE } from './config.js';
import { hasLineOfSight, moveBody, nextStepToward } from './terrain.js';
import { addText, addStraw, addRing, shake } from './effects.js';

const POKE_RADIUS = 3;
const MAX_POKES = 2;

// Hay bales and tables near a point: the hiding spots a suspicious farmer will poke with his knife.
function nearbyHidingSpots(level, at) {
  const spots = [];
  level.grid.forEach((row, y) => row.forEach((tile, x) => {
    const d = Math.hypot(x + 0.5 - at.x, y + 0.5 - at.y);
    if (tile === 'H' && d <= POKE_RADIUS) spots.push({ x: x + 0.5, y: y + 0.5, d });
  }));
  return spots.sort((a, b) => a.d - b.d).slice(0, MAX_POKES);
}

export const CONE_HALF = 0.62;

export function createFarmer(spawn, patrol) {
  return {
    x: spawn.x, y: spawn.y, spawn: { ...spawn }, patrol,
    facing: Math.PI / 2, state: 'patrol', alert: 0, target: null, decoy: null,
    patrolIndex: 0, lastSeen: null, loseT: 0, searchT: 0, pathT: 0, step: null,
    sawHide: false, mark: null, markT: 0, walkT: 0,
  };
}

export function resetFarmer(f) {
  Object.assign(f, createFarmer(f.spawn, f.patrol));
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function farmerSees(f, stage) {
  const t = stage.turkey;
  if (t.hidden && !f.sawHide) return false;
  const dx = t.x - f.x;
  const dy = t.y - f.y;
  const d = Math.hypot(dx, dy);
  if (d > stage.def.visionRange) return false;
  if (d > 1.3 && Math.abs(angleDiff(Math.atan2(dy, dx), f.facing)) > CONE_HALF) return false;
  return hasLineOfSight(stage.level, f.x, f.y, t.x, t.y);
}

function setMark(f, mark) {
  f.mark = mark;
  f.markT = 1.4;
}

function startSearch(f, target, time) {
  f.state = 'search';
  f.target = { x: target.x, y: target.y };
  f.searchT = time;
  f.step = null;
  f.pokes = null;
  f.poking = false;
}

// Called when a thrown corn cob lands: every farmer in earshot who is not chasing goes to look.
export function hearDecoy(stage, decoy, events) {
  for (const f of stage.farmers) {
    if (f.state === 'chase') continue;
    if (Math.hypot(f.x - decoy.x, f.y - decoy.y) > DECOY_HEAR_RANGE) continue;
    startSearch(f, decoy, SEARCH_TIME * 0.6);
    f.decoy = decoy;
    setMark(f, '?');
    addText(stage, f.x, f.y - 1.4, 'Corn?', '#ffc93c', 16);
    events.push({ type: 'suspicious' });
  }
}

// The dog barked: every farmer not already chasing comes to search (and poke the hay) where it was.
export function hearBark(stage, at, events) {
  for (const f of stage.farmers) {
    if (f.state === 'chase') continue;
    startSearch(f, at, SEARCH_TIME);
    f.decoy = null;
    f.alert = Math.max(f.alert, 0.5);
    setMark(f, '?');
    addText(stage, f.x, f.y - 1.4, 'What is it, boy?', '#ffc93c', 15);
    events.push({ type: 'suspicious' });
  }
}

function senseTurkey(f, stage, run, dt, events) {
  const t = stage.turkey;
  const def = stage.def;
  const sees = farmerSees(f, stage);
  if (sees) {
    const d = Math.hypot(t.x - f.x, t.y - f.y);
    const closeness = 1 - d / def.visionRange;
    f.alert = Math.min(1, f.alert + dt * (0.8 + 2.4 * closeness) * (f.state === 'chase' ? 3 : 1));
    f.lastSeen = { x: t.x, y: t.y };
    f.loseT = 0;
    if (f.state !== 'chase' && f.alert >= 1) {
      f.state = 'chase';
      f.decoy = null;
      f.step = null;
      setMark(f, '!');
      run.spotted++;
      stage.everSpotted = true;
      addText(stage, f.x, f.y - 1.6, 'SPOTTED!', '#ff5a4e', 20);
      addRing(stage, f.x, f.y - 1.2, '#ff5a4e');
      shake(stage, 0.15);
      events.push({ type: 'spotted' });
    } else if (f.state === 'patrol' && f.alert > 0.35) {
      startSearch(f, t, SEARCH_TIME);
      setMark(f, '?');
      events.push({ type: 'suspicious' });
    }
  } else {
    f.alert = Math.max(0, f.alert - dt * (f.state === 'chase' ? 0.12 : 0.25));
  }
  // He was looking right at the turkey as it dove into the hay: he knows where it is.
  if (t.hidden && f.state === 'chase' && !f.sawHide && f.loseT < 0.3 && f.lastSeen &&
      Math.hypot(f.lastSeen.x - t.x, f.lastSeen.y - t.y) < 1.5) {
    f.sawHide = true;
    addText(stage, f.x, f.y - 1.6, 'I saw that!', '#ff5a4e', 16);
  }
  if (!t.hidden) f.sawHide = false;
  return sees;
}

function chooseGoal(f, stage, sees, dt, events) {
  const def = stage.def;
  const t = stage.turkey;
  if (f.state === 'chase') {
    if (!sees && !f.sawHide) {
      f.loseT += dt;
      if (f.loseT > LOSE_SIGHT_TIME) {
        startSearch(f, f.lastSeen, SEARCH_TIME);
        setMark(f, '?');
        addText(stage, f.x, f.y - 1.6, 'Where did it go?', '#ffc93c', 15);
        events.push({ type: 'lost' });
        return { goal: f.target, speed: def.patrolSpeed * 1.2 };
      }
    }
    const goal = sees || f.sawHide ? { x: t.x, y: t.y } : f.lastSeen;
    return { goal, speed: def.chaseSpeed };
  }
  if (f.state === 'search') {
    if (Math.hypot(f.target.x - f.x, f.target.y - f.y) < 0.5) {
      if (f.decoy && !f.decoy.eaten) {
        f.decoy.eaten = true;
        addText(stage, f.x, f.y - 1.4, 'Just corn...', '#fff3dc', 15);
      }
      if (f.poking) {
        // He jabs the hay he is standing at: a turkey hiding inside is found.
        f.poking = false;
        f.pokeWait = 0.9;
        addStraw(stage, f.x, f.y, 12);
        addText(stage, f.x, f.y - 1.4, 'Poke!', '#ffc93c', 16);
        events.push({ type: 'poke' });
        if (t.hidden && Math.hypot(t.x - f.x, t.y - f.y) < 0.6) events.push({ type: 'caught', found: true });
      }
      // Searching where the turkey vanished (not a decoy): check the closest hiding spots first.
      if (!f.pokes) f.pokes = f.decoy ? [] : nearbyHidingSpots(stage.level, f.target);
      f.pokeWait = (f.pokeWait || 0) - dt;
      if (f.pokes.length && f.pokeWait <= 0) {
        f.target = f.pokes.shift();
        f.poking = true;
        f.step = null;
        return { goal: f.target, speed: def.patrolSpeed * 1.2 };
      }
      f.searchT -= dt;
      f.facing += dt * 2.4;
      if (f.searchT <= 0 && !f.pokes.length) {
        f.state = 'patrol';
        f.decoy = null;
        f.alert = 0;
      }
      return { goal: null, speed: 0 };
    }
    return { goal: f.target, speed: def.patrolSpeed * 1.2 };
  }
  const point = f.patrol[f.patrolIndex % Math.max(1, f.patrol.length)];
  if (!point) return { goal: null, speed: 0 };
  if (Math.hypot(point.x - f.x, point.y - f.y) < 0.5) {
    f.patrolIndex = (f.patrolIndex + 1 + Math.floor(Math.random() * 2)) % f.patrol.length;
  }
  return { goal: point, speed: def.patrolSpeed };
}

function walkToward(f, stage, goal, speed, dt, sees) {
  if (!goal) return;
  f.pathT -= dt;
  if (f.pathT <= 0 || !f.step || Math.hypot(f.step.x - f.x, f.step.y - f.y) < 0.08) {
    f.step = nextStepToward(stage.level, f.x, f.y, goal.x, goal.y);
    f.pathT = 0.2;
  }
  if (!f.step) return;
  const dx = f.step.x - f.x;
  const dy = f.step.y - f.y;
  const d = Math.hypot(dx, dy);
  if (d < 0.01) return;
  const stepLen = Math.min(d, speed * dt);
  moveBody(stage.level, f, (dx / d) * stepLen, (dy / d) * stepLen, 0.3, false);
  f.walkT += stepLen * 2.5;
  const t = stage.turkey;
  const want = sees ? Math.atan2(t.y - f.y, t.x - f.x) : Math.atan2(dy, dx);
  f.facing += angleDiff(want, f.facing) * Math.min(1, dt * 8);
}

export function updateFarmer(f, stage, run, dt, events) {
  f.markT = Math.max(0, f.markT - dt);
  const sees = senseTurkey(f, stage, run, dt, events);
  const { goal, speed } = chooseGoal(f, stage, sees, dt, events);
  walkToward(f, stage, goal, speed, dt, sees);
  const t = stage.turkey;
  if (t.invuln <= 0 && (!t.hidden || f.sawHide) && Math.hypot(t.x - f.x, t.y - f.y) < CATCH_DIST) {
    events.push({ type: 'caught' });
  }
}
