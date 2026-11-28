// A run (lives, score across stages) and the live stage: loading it, stepping it, applying damage.
import { START_LIVES, START_CORN, INVULN_TIME } from './config.js';
import { STAGES, parseStage } from './levels.js';
import { createTurkey, updateTurkey } from './turkey.js';
import { createFarmer, resetFarmer, updateFarmer, hearDecoy, hearBark } from './farmer.js';
import { createDog, updateDog } from './dog.js';
import { createKnife, updateKnives, updateOvens } from './hazards.js';
import { addText, addFeathers, addRing, updateEffects, shake, slowMotion } from './effects.js';
import { createCamera, updateCamera } from './camera.js';

const NEAR_MISS_POINTS = 25;

export function createRun() {
  return {
    stageIndex: 0, lives: START_LIVES, score: 0, corn: START_CORN, time: 0,
    spotted: 0, cause: null, stagesCleared: 0, medals: [],
  };
}

export function loadStage(index) {
  const def = STAGES[index];
  const level = parseStage(def);
  return {
    def, index, level, time: 0,
    turkey: createTurkey(level.start),
    farmers: level.farmers.map((p) => createFarmer(p, level.patrol)),
    knives: level.knives.map((k) => createKnife(k, def.knifeSpeed)),
    dogs: level.dogs.map(createDog),
    hurt: false,
    ovens: level.ovens,
    decoys: [], particles: [], texts: [],
    shake: 0, flash: 0, slowmo: 0, cleared: false, everSpotted: false, gameOver: false,
    camera: createCamera(),
  };
}

function updateDecoys(stage, dt, events) {
  for (const d of stage.decoys) {
    if (!d.landed) {
      d.flight += dt;
      if (d.flight >= d.dur) {
        d.landed = true;
        hearDecoy(stage, d, events);
      }
    } else {
      d.life -= dt;
    }
  }
  stage.decoys = stage.decoys.filter((d) => !d.eaten && d.life > 0);
}

function hurtTurkey(stage, run, cause, events) {
  const t = stage.turkey;
  if (t.invuln > 0 || stage.gameOver) return;
  run.lives--;
  stage.hurt = true;
  t.invuln = INVULN_TIME;
  shake(stage, 0.4);
  stage.flash = 0.25;
  addFeathers(stage, t.x, t.y, 14);
  addText(stage, t.x, t.y - 0.8, cause === 'oven' ? 'ROASTED!' : 'SLICED!', '#ff5a4e', 22);
  events.push({ type: 'hurt' });
  if (run.lives <= 0) {
    run.cause = cause;
    stage.gameOver = true;
  }
}

function rewardNearMiss(stage, run, e) {
  run.score += NEAR_MISS_POINTS;
  slowMotion(stage, 0.3);
  addRing(stage, e.x, e.y, '#ffc93c');
  addText(stage, e.x, e.y - 1, `CLOSE ONE! +${NEAR_MISS_POINTS}`, '#ffc93c', 18);
}

function catchTurkey(stage, run, events, found) {
  const t = stage.turkey;
  if (t.invuln > 0 || stage.gameOver) return;
  run.lives--;
  stage.hurt = true;
  shake(stage, 0.5);
  slowMotion(stage, 0.4);
  addFeathers(stage, t.x, t.y, 20);
  addText(stage, t.x, t.y - 1, found ? 'FOUND YOU!' : 'GOTCHA!', '#ff5a4e', 22);
  events.push({ type: 'grabbed' });
  if (run.lives <= 0) {
    run.cause = 'farmer';
    stage.gameOver = true;
    return;
  }
  // Wriggle free: back to the stage entrance with a moment of safety, farmers back on patrol.
  t.x = stage.level.start.x;
  t.y = stage.level.start.y;
  t.hidden = false;
  t.air = 0;
  t.dashT = 0;
  t.invuln = INVULN_TIME + 0.6;
  stage.farmers.forEach(resetFarmer);
  addText(stage, t.x + 1, t.y, 'Wriggled free!', '#fff3dc', 18);
}

export function updateStage(stage, run, input, realDt) {
  const events = [];
  // Slow motion for near misses and grabs: the world runs at a third of the speed for a moment.
  const dt = stage.slowmo > 0 ? realDt * 0.35 : realDt;
  stage.slowmo = Math.max(0, stage.slowmo - realDt);
  stage.time += dt;
  run.time += dt;
  updateTurkey(stage, run, input, dt, events);
  for (const f of stage.farmers) updateFarmer(f, stage, run, dt, events);
  for (const d of stage.dogs) updateDog(d, stage, dt, events);
  updateKnives(stage, dt, events);
  updateOvens(stage, events);
  updateDecoys(stage, dt, events);
  for (const e of [...events]) {
    if (e.type === 'hit') hurtTurkey(stage, run, e.cause, events);
    if (e.type === 'caught') catchTurkey(stage, run, events, e.found);
    if (e.type === 'nearmiss') rewardNearMiss(stage, run, e);
    if (e.type === 'bark') hearBark(stage, e, events);
  }
  updateEffects(stage, dt);
  updateCamera(stage, realDt);
  return events;
}

export const MEDALS = ['', 'Bronze', 'Silver', 'Gold'];

// Gold: never spotted and never hurt. Silver: one of the two. Bronze: just got away.
export function stageMedal(stage) {
  return 1 + (stage.everSpotted ? 0 : 1) + (stage.hurt ? 0 : 1);
}

export function stageBonus(stage) {
  const timeBonus = Math.max(0, Math.round(300 - stage.time * 4));
  const sneakBonus = stage.everSpotted ? 0 : 200;
  const medal = stageMedal(stage);
  return { timeBonus, sneakBonus, medal, medalBonus: (medal - 1) * 100 };
}

export { STAGES };
