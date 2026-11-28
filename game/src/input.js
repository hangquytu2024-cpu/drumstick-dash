// Keyboard and mouse state, read once per frame by the game loop.
import { WIDTH, HEIGHT } from './config.js';

const BLOCKED_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: WIDTH / 2, y: HEIGHT / 2, clicked: false };

  window.addEventListener('keydown', (e) => {
    if (BLOCKED_KEYS.includes(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => down.clear());

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      mouse.x = ((e.clientX - r.left) * WIDTH) / r.width;
      mouse.y = ((e.clientY - r.top) * HEIGHT) / r.height;
    }
  }
  canvas.addEventListener('mousemove', toCanvas);
  canvas.addEventListener('mousedown', (e) => {
    toCanvas(e);
    if (e.button === 0) mouse.clicked = true;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    mouse,
    isDown: (code) => down.has(code),
    wasPressed: (code) => pressed.has(code),
    anyPressed: (codes) => codes.some((c) => pressed.has(c)),
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}
