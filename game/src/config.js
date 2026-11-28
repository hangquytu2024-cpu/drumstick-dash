// Shared constants: canvas size, tile grid, tuning numbers and the autumn palette.
export const TILE = 32;
export const COLS = 30;
export const ROWS = 18;
export const HUD_H = 64;
export const WIDTH = COLS * TILE;
export const HEIGHT = ROWS * TILE + HUD_H;

export const START_LIVES = 3;
export const START_CORN = 2;
export const TURKEY_RADIUS = 0.3;
export const TURKEY_SPEED = 4.2;
export const MUD_FACTOR = 0.45;
export const DASH_SPEED = 10;
export const DASH_TIME = 0.18;
export const DASH_COOLDOWN = 1.4;
export const JUMP_TIME = 0.5;
export const INVULN_TIME = 1.6;
export const THROW_RANGE = 6;

export const CATCH_DIST = 0.55;
export const LOSE_SIGHT_TIME = 2.5;
export const SEARCH_TIME = 4;
export const DECOY_HEAR_RANGE = 8;

export const PALETTE = {
  ink: '#2b1a12',
  cream: '#fff3dc',
  gold: '#ffc93c',
  orange: '#f28c28',
  rust: '#c2491d',
  red: '#d7263d',
  brown: '#7a4a26',
  darkBrown: '#4a2c17',
  leaf: '#e0a13a',
  grass: '#8fa443',
  grassDark: '#6f8636',
  hay: '#e8c25a',
  hayDark: '#b8902e',
  mud: '#6b4a2f',
  plank: '#a8703f',
  plankDark: '#80522b',
  tileA: '#f3e3c3',
  tileB: '#e2c99c',
  counter: '#9b5d33',
  steel: '#d9dde3',
  sky: '#f6b25a',
};
