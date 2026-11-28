// Game loop and screen flow: title > stage intro > play > stage clear > ... > caught or escaped.
import { WIDTH, HEIGHT } from './config.js';
import { createInput } from './input.js';
import { initAudio, sfx, startMusic, stopMusic, setChaseMusic, toggleMute } from './audio.js';
import { createRun, loadStage, updateStage, stageBonus, STAGES } from './world.js';
import { buildTerrain, drawStage } from './render-world.js';
import { drawHud, drawHint } from './hud.js';
import { drawTitle, drawStageIntro, drawStageClear, drawPause, drawCaught, drawEscaped } from './screens.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = WIDTH;
canvas.height = HEIGHT;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

const BEST_KEY = 'drumstick-dash-best';
const game = { mode: 'title', modeT: 0, run: null, stage: null, terrain: null, bonus: null, best: loadBest(), clock: 0, heartT: 0, bestMedals: [] };
game.bestMedals = loadMedals();
// The title screen shows the real terrain of each stage as a postcard of the route ahead.
const stagePreviews = STAGES.map((_, i) => buildTerrain(loadStage(i)));

function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}

function saveBest(score) {
  if (score <= game.best) return;
  game.best = score;
  try { localStorage.setItem(BEST_KEY, String(score)); } catch { /* storage may be off */ }
}

function setMode(mode) {
  game.mode = mode;
  game.modeT = 0;
}

function beginStage(index) {
  game.run.stageIndex = index;
  game.stage = loadStage(index);
  game.terrain = buildTerrain(game.stage);
  setMode('intro');
  startMusic(index);
}

function startRun() {
  initAudio();
  sfx.gobble();
  game.run = createRun();
  beginStage(0);
}

function endRun(kind) {
  saveBest(game.run.score);
  stopMusic();
  setChaseMusic(false);
  if (kind === 'escaped') sfx.escaped();
  else sfx.caught();
  setMode(kind);
}

const EVENT_SOUNDS = {
  pickup: sfx.pickup, jump: sfx.jump, dash: sfx.dash, throw: sfx.throwCorn, spotted: sfx.spotted,
  suspicious: sfx.suspicious, lost: sfx.lost, hurt: sfx.hit, grabbed: sfx.hit, flame: sfx.flame, hide: sfx.hide,
  poke: sfx.poke, nearmiss: sfx.nearMiss, bark: sfx.bark, dogEat: sfx.dogEat,
};

const MEDALS_KEY = 'drumstick-dash-medals';

function loadMedals() {
  try {
    const saved = JSON.parse(localStorage.getItem(MEDALS_KEY) || '[]');
    return STAGES.map((_, i) => Number(saved[i]) || 0);
  } catch {
    return STAGES.map(() => 0);
  }
}

function saveMedal(index, medal) {
  if (medal <= game.bestMedals[index]) return;
  game.bestMedals[index] = medal;
  try { localStorage.setItem(MEDALS_KEY, JSON.stringify(game.bestMedals)); } catch { /* storage may be off */ }
}

const HEARTBEAT_GAP = 0.55;

const START_KEYS = ['Enter', 'Space', 'NumpadEnter'];

function updatePlay(dt) {
  if (input.anyPressed(['KeyP', 'Escape'])) {
    setMode('paused');
    return;
  }
  const { stage, run } = game;
  const events = updateStage(stage, run, input, dt);
  for (const e of events) EVENT_SOUNDS[e.type]?.();
  const chased = stage.farmers.some((f) => f.state === 'chase');
  setChaseMusic(chased);
  game.heartT = chased ? game.heartT - dt : 0;
  if (chased && game.heartT <= 0) {
    sfx.heartbeat();
    game.heartT = HEARTBEAT_GAP;
  }
  if (stage.gameOver) {
    endRun('caught');
  } else if (stage.cleared) {
    game.bonus = stageBonus(stage);
    run.score += game.bonus.timeBonus + game.bonus.sneakBonus + game.bonus.medalBonus;
    run.stagesCleared++;
    run.medals.push(game.bonus.medal);
    saveMedal(stage.index, game.bonus.medal);
    sfx.stageClear();
    sfx.medal(game.bonus.medal);
    setMode('clear');
  }
}

function update(dt) {
  game.clock += dt;
  game.modeT += dt;
  if (input.wasPressed('KeyM')) toggleMute();
  switch (game.mode) {
    case 'title':
      if (input.anyPressed(START_KEYS) || input.mouse.clicked) startRun();
      break;
    case 'intro':
      if (game.modeT > 2.4 || (game.modeT > 0.4 && (input.anyPressed(START_KEYS) || input.mouse.clicked))) setMode('play');
      break;
    case 'play':
      updatePlay(dt);
      break;
    case 'paused':
      if (input.wasPressed('KeyP')) setMode('play');
      else if (input.wasPressed('Escape')) { stopMusic(); setMode('title'); }
      break;
    case 'clear':
      if (game.modeT > 2.2) {
        if (game.stage.index + 1 >= STAGES.length) endRun('escaped');
        else beginStage(game.stage.index + 1);
      }
      break;
    case 'caught':
    case 'escaped':
      if (game.modeT > 0.6 && (input.wasPressed('KeyR') || input.mouse.clicked || input.anyPressed(START_KEYS))) startRun();
      else if (input.wasPressed('Escape')) setMode('title');
      break;
  }
  input.endFrame();
}

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  const { mode, stage, run } = game;
  if (mode === 'title') return drawTitle(ctx, game.clock, game.best, stagePreviews, game.bestMedals);
  if (mode === 'caught') return drawCaught(ctx, run, game.best, game.clock);
  if (mode === 'escaped') return drawEscaped(ctx, run, game.best, game.clock);
  drawStage(ctx, stage, game.terrain);
  drawHud(ctx, run, stage);
  if (mode === 'play') drawHint(ctx, run, stage);
  if (mode === 'intro') drawStageIntro(ctx, stage, game.modeT);
  if (mode === 'clear') drawStageClear(ctx, stage, game.bonus);
  if (mode === 'paused') drawPause(ctx);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// ?shot=<name> freezes a staged moment of real play for the screenshots; otherwise play normally.
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
// ?debug exposes the live state on window so a playtest can read where everyone is.
if (params.has('debug')) window.drumstickDebug = game;
if (shotName && setupShot(game, shotName)) {
  if (game.stage) game.terrain = buildTerrain(game.stage);
  render();
} else {
  requestAnimationFrame(frame);
}
