// Screenshot scenes (?shot=title|farm|kitchen|caught|escaped): real stages and screens from the game's
// own code, with the actors placed at a dramatic moment and the frame frozen.
import { createRun, loadStage } from './world.js';
import { addText, addFeathers, addRing, addDust, addEmber } from './effects.js';
import { updateCamera } from './camera.js';

function chaseFarmer(f, x, y, turkey) {
  f.x = x;
  f.y = y;
  f.state = 'chase';
  f.alert = 1;
  f.mark = '!';
  f.markT = 1;
  f.walkT = 2.2;
  f.facing = Math.atan2(turkey.y - y, turkey.x - x);
}

const SCENES = {
  title(game) {
    game.mode = 'title';
    game.best = 1630;
    game.bestMedals = [3, 2, 0];
    game.clock = 1.3;
  },
  farm(game) {
    const run = createRun();
    Object.assign(run, { score: 140, corn: 3, time: 47, spotted: 1 });
    const stage = loadStage(0);
    stage.time = 2.1;
    stage.level.corn.slice(0, 3).forEach((c) => { c.taken = true; });
    const t = stage.turkey;
    Object.assign(t, { x: 13.4, y: 8.5, facing: 0.1, moving: true, walkT: 1.3, air: 0.25, dashCd: 0.6 });
    chaseFarmer(stage.farmers[0], 9.6, 8.6, t);
    addText(stage, 9.6, 6.6, 'SPOTTED!', '#ff5a4e', 20);
    addRing(stage, 9.6, 7.4, '#ff5a4e');
    stage.particles.at(-1).life = 0.3;
    for (let i = 0; i < 5; i++) addDust(stage, 12.9 - i * 0.35, 8.5, true);
    stage.particles.forEach((p, i) => { if (p.kind === 'dust') p.life = 0.15 + i * 0.08; });
    stage.decoys.push({ x0: 13, y0: 8, x: 22.5, y: 10.5, flight: 1, dur: 0.45, landed: true, life: 5, eaten: false });
    game.run = run;
    game.stage = stage;
    game.mode = 'play';
  },
  kitchen(game) {
    const run = createRun();
    Object.assign(run, { score: 860, corn: 1, time: 162, spotted: 4, lives: 2, stagesCleared: 2 });
    const stage = loadStage(2);
    stage.time = 0.45;
    stage.level.corn.slice(0, 2).forEach((c) => { c.taken = true; });
    const t = stage.turkey;
    Object.assign(t, { x: 8.2, y: 2.4, facing: 0, moving: true, walkT: 2.4, air: 0.2, dashCd: 1.2 });
    chaseFarmer(stage.farmers[0], 13.2, 2.4, t);
    stage.knives[0].x = 10.6;
    stage.knives[0].dir = -1;
    addFeathers(stage, 6.4, 2.6, 8);
    stage.particles.forEach((p) => { p.x += p.vx * 0.15; p.y += p.vy * 0.15; });
    addText(stage, 5.5, 5.3, 'TOO HOT!', '#ffc93c', 18);
    for (let i = 0; i < 24; i++) addEmber(stage, 5.5, 2 + (i % 3));
    stage.particles.forEach((p) => { if (p.kind === 'ember') { p.x += p.vx * 0.3; p.y += p.vy * 0.3; } });
    game.run = run;
    game.stage = stage;
    game.mode = 'play';
  },
  caught(game) {
    const run = createRun();
    Object.assign(run, { score: 860, time: 171, spotted: 5, lives: 0, stagesCleared: 2, cause: 'oven', medals: [2, 1] });
    game.run = run;
    game.best = 1630;
    game.mode = 'caught';
    game.clock = 0.7;
  },
  escaped(game) {
    const run = createRun();
    Object.assign(run, { score: 1630, time: 203, spotted: 2, lives: 1, stagesCleared: 3, medals: [3, 2, 2] });
    game.run = run;
    game.best = 1630;
    game.mode = 'escaped';
    game.clock = 0.9;
  },
};

export function setupShot(game, name) {
  const scene = SCENES[name];
  if (!scene) return false;
  scene(game);
  if (game.stage) updateCamera(game.stage, 0, true);
  return true;
}
