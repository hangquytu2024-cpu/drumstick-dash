// A run (lives, score across stages) and the live stage: loading it, stepping it, applying damage.
import { START_LIVES, START_CORN, INVULN_TIME } from './config.js';
import { STAGES, parseStage } from './levels.js';
import { createTurkey, updateTurkey } from './turkey.js';
import { createFarmer, resetFarmer, updateFarmer, hearDecoy } from './farmer.js';
import { createKnife, updateKnives, updateOvens } from './hazards.js';
import { addText, addFeathers, updateEffects } from './effects.js';

export function createRun() {
  return { stageIndex: 0, lives: START_LIVES, score: 0, corn: START_CORN, time: 0, spotted: 0, cause: null, stagesCleared: 0 };
}

export function loadStage(index) {
  const def = STAGES[index];
  const level = parseStage(def);
  return {
    def, index, level, time: 0,
    turkey: createTurkey(level.start),
    farmers: level.farmers.map((p) => createFarmer(p, level.patrol)),
    knives: level.knives.map((k) => createKnife(k, def.knifeSpeed)),
    ovens: level.ovens,
    decoys: [], particles: [], texts: [],
    shake: 0, flash: 0, cleared: false, everSpotted: false, gameOver: false,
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
  t.invuln = INVULN_TIME;
  stage.shake = 0.4;
  stage.flash = 0.25;
  addFeathers(stage, t.x, t.y, 14);
  addText(stage, t.x, t.y - 0.8, cause === 'oven' ? 'ROASTED!' : 'SLICED!', '#ff5a4e', 22);
  events.push({ type: 'hurt' });
  if (run.lives <= 0) {
    run.cause = cause;
    stage.gameOver = true;
  }
}

function catchTurkey(stage, run, events) {
  const t = stage.turkey;
  if (t.invuln > 0 || stage.gameOver) return;
  run.lives--;
  stage.shake = 0.5;
  addFeathers(stage, t.x, t.y, 20);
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

export function updateStage(stage, run, input, dt) {
  const events = [];
  stage.time += dt;
  run.time += dt;
  updateTurkey(stage, run, input, dt, events);
  for (const f of stage.farmers) updateFarmer(f, stage, run, dt, events);
  updateKnives(stage, dt, events);
  updateOvens(stage, events);
  updateDecoys(stage, dt, events);
  for (const e of [...events]) {
    if (e.type === 'hit') hurtTurkey(stage, run, e.cause, events);
    if (e.type === 'caught') catchTurkey(stage, run, events);
  }
  updateEffects(stage, dt);
  return events;
}

export function stageBonus(stage) {
  const timeBonus = Math.max(0, Math.round(300 - stage.time * 4));
  const sneakBonus = stage.everSpotted ? 0 : 200;
  return { timeBonus, sneakBonus };
}

export { STAGES };
