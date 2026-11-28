// Camera: shows the whole stage while sneaking, and zooms in on the turkey and farmer during a chase.
import { TILE, WIDTH, ROWS, HUD_H } from './config.js';

const CHASE_ZOOM = 1.45;
const MAP_H = ROWS * TILE;

export function createCamera() {
  return { zoom: 1, cx: WIDTH / 2, cy: MAP_H / 2, left: 0, top: 0 };
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

// Eases the camera toward its target; snap jumps straight there (used for screenshot scenes).
export function updateCamera(stage, dt, snap = false) {
  const cam = stage.camera;
  const t = stage.turkey;
  const chaser = stage.farmers.find((f) => f.state === 'chase');
  const wantZoom = chaser ? CHASE_ZOOM : 1;
  let fx = t.x * TILE;
  let fy = t.y * TILE;
  if (chaser) {
    fx = (t.x * 0.6 + chaser.x * 0.4) * TILE;
    fy = (t.y * 0.6 + chaser.y * 0.4) * TILE;
  }
  const k = snap ? 1 : Math.min(1, dt * 3);
  cam.zoom += (wantZoom - cam.zoom) * k;
  cam.cx += (fx - cam.cx) * k;
  cam.cy += (fy - cam.cy) * k;
  const viewW = WIDTH / cam.zoom;
  const viewH = MAP_H / cam.zoom;
  cam.left = clamp(cam.cx - viewW / 2, 0, WIDTH - viewW);
  cam.top = clamp(cam.cy - viewH / 2, 0, MAP_H - viewH);
}

export function applyCamera(ctx, cam) {
  ctx.translate(0, HUD_H);
  ctx.beginPath();
  ctx.rect(0, 0, WIDTH, MAP_H);
  ctx.clip();
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.left, -cam.top);
}

// Converts a point on the canvas (mouse) to map tile units.
export function screenToTile(cam, sx, sy) {
  return {
    x: (cam.left + sx / cam.zoom) / TILE,
    y: (cam.top + (sy - HUD_H) / cam.zoom) / TILE,
  };
}
