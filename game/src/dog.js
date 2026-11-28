// The guard dog: chained near its kennel, it sniffs out the turkey (even hidden in hay) and barks
// for the farmer. A tossed corn cob keeps it busy for a few seconds.
import { moveBody } from './terrain.js';
import { addText, addRing } from './effects.js';

const LEASH = 3;
const SNIFF_RANGE = 2.4;
const BARK_TIME = 1.2;
const BARK_COOLDOWN = 3.5;
const EAT_TIME = 4;

export function createDog(home) {
  return {
    x: home.x, y: home.y, home: { ...home }, facing: 0, roamT: 0, target: null,
    barkT: 0, cooldown: 0, eatT: 0, walkT: 0,
  };
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function walk(dog, stage, goal, speed, dt) {
  const dx = goal.x - dog.x;
  const dy = goal.y - dog.y;
  const d = Math.hypot(dx, dy);
  if (d < 0.05) return;
  const step = Math.min(d, speed * dt);
  const before = { x: dog.x, y: dog.y };
  moveBody(stage.level, dog, (dx / d) * step, (dy / d) * step, 0.25, false);
  // The chain: never further than LEASH tiles from the kennel.
  if (dist(dog, dog.home) > LEASH) {
    dog.x = before.x;
    dog.y = before.y;
  }
  dog.facing = Math.atan2(dy, dx);
  dog.walkT += step * 4;
}

export function updateDog(dog, stage, dt, events) {
  dog.barkT = Math.max(0, dog.barkT - dt);
  dog.cooldown = Math.max(0, dog.cooldown - dt);
  if (dog.eatT > 0) {
    dog.eatT -= dt;
    return;
  }
  const t = stage.turkey;
  const corn = stage.decoys.find((c) => c.landed && !c.eaten && dist(c, dog.home) < LEASH + 1);
  if (corn) {
    if (dist(dog, corn) < 0.5) {
      corn.eaten = true;
      dog.eatT = EAT_TIME;
      addText(stage, dog.x, dog.y - 0.9, 'Nom nom!', '#ffc93c', 15);
      events.push({ type: 'dogEat' });
      return;
    }
    walk(dog, stage, corn, 4, dt);
    return;
  }
  if (dist(dog, t) < SNIFF_RANGE && dog.cooldown === 0) {
    dog.barkT = BARK_TIME;
    dog.cooldown = BARK_COOLDOWN;
    addText(stage, dog.x, dog.y - 1, 'WOOF! WOOF!', '#ff5a4e', 17);
    addRing(stage, dog.x, dog.y - 0.4, '#ffc93c');
    events.push({ type: 'bark', x: t.x, y: t.y });
  }
  if (dog.barkT > 0) {
    dog.facing = Math.atan2(t.y - dog.y, t.x - dog.x);
    return;
  }
  dog.roamT -= dt;
  if (!dog.target || dog.roamT <= 0) {
    dog.roamT = 2 + Math.random() * 2;
    dog.target = {
      x: dog.home.x + (Math.random() * 2 - 1) * LEASH * 0.8,
      y: dog.home.y + (Math.random() * 2 - 1) * LEASH * 0.8,
    };
  }
  walk(dog, stage, dog.target, 1.6, dt);
}
