// ============================================================
// VOIDRUN — Map definitions
// Design: alternate enemy-only stretches with short wall passages.
// Gold pills appear ONE AT A TIME, well spaced.
// Walls: absolute x coords (0 to W).
// Enemies/Pills: x is normalized 0–1.
// ============================================================

import { GAME } from './config';
import type { GameMap } from './types';

const W = GAME.WIDTH;

export const MAP_TUTORIAL: GameMap = {
  name: 'SECTOR 1 — INITIATION',
  sections: [
    // -- Section 0: Open warmup --
    {
      length: 2400,
      background: 'void',
      walls: [],
      enemies: [
        { y: 300, x: 0.5, type: 'tracker' },
        { y: 550, x: 0.3, type: 'tracker' },
        { y: 550, x: 0.7, type: 'tracker' },
        { y: 800, x: 0.2, type: 'tracker' },
        { y: 800, x: 0.8, type: 'tracker' },
        { y: 1050, x: 0.5, type: 'tracker' },
        { y: 1050, x: 0.15, type: 'tracker' },
        { y: 1300, x: 0.4, type: 'tracker' },
        { y: 1300, x: 0.6, type: 'tracker' },
        { y: 1550, x: 0.3, type: 'tracker' },
        { y: 1550, x: 0.7, type: 'tracker' },
        { y: 1800, x: 0.5, type: 'tracker' },
        { y: 2050, x: 0.2, type: 'tracker' },
        { y: 2050, x: 0.5, type: 'tracker' },
        { y: 2050, x: 0.8, type: 'tracker' },
      ],
      pills: [
        { y: 700, x: 0.5, pillType: 'gold' },
        { y: 1700, x: 0.5, pillType: 'gold' },
      ],
    },

    // -- Section 1: Nebula — tunnel passage --
    {
      length: 3000,
      background: 'nebula',
      walls: [
        { y: 1400, gapLeft: W * 0.2, gapRight: W * 0.8 },
        { y: 1600, gapLeft: W * 0.25, gapRight: W * 0.75 },
        { y: 2400, gapLeft: 0, gapRight: W * 0.55 },
        { y: 2650, gapLeft: W * 0.45, gapRight: W },
      ],
      enemies: [
        { y: 200, x: 0.5, type: 'tracker' },
        { y: 400, x: 0.3, type: 'tracker' },
        { y: 400, x: 0.7, type: 'tracker' },
        { y: 650, x: 0.5, type: 'tracker' },
        { y: 650, x: 0.2, type: 'tracker' },
        { y: 900, x: 0.4, type: 'tracker' },
        { y: 900, x: 0.6, type: 'tracker' },
        { y: 1100, x: 0.5, type: 'tracker' },
        { y: 1100, x: 0.8, type: 'tracker' },
        { y: 1500, x: 0.5, type: 'tracker' },
        { y: 1850, x: 0.3, type: 'tracker' },
        { y: 1850, x: 0.7, type: 'tracker' },
        { y: 2100, x: 0.5, type: 'tracker' },
        { y: 2100, x: 0.15, type: 'tracker' },
        { y: 2100, x: 0.85, type: 'tracker' },
        { y: 2500, x: 0.3, type: 'tracker' },
        { y: 2750, x: 0.7, type: 'tracker' },
      ],
      pills: [
        { y: 500, x: 0.5, pillType: 'gold' },
        { y: 1250, x: 0.5, pillType: 'gold' },
        { y: 2000, x: 0.5, pillType: 'blue' },
        { y: 2850, x: 0.5, pillType: 'gold' },
      ],
    },

    // -- Section 2: Deepspace — heavy enemies, gauntlet --
    {
      length: 3500,
      background: 'deepspace',
      walls: [
        { y: 2000, gapLeft: W * 0.15, gapRight: W * 0.85 },
        { y: 2200, gapLeft: W * 0.5, gapRight: W },
        { y: 2400, gapLeft: 0, gapRight: W * 0.5 },
        { y: 2600, gapLeft: W * 0.25, gapRight: W * 0.75 },
      ],
      enemies: [
        { y: 250, x: 0.5, type: 'tracker' },
        { y: 450, x: 0.3, type: 'tracker' },
        { y: 450, x: 0.7, type: 'tracker' },
        { y: 700, x: 0.2, type: 'tracker' },
        { y: 700, x: 0.5, type: 'tracker' },
        { y: 700, x: 0.8, type: 'tracker' },
        { y: 950, x: 0.4, type: 'tracker' },
        { y: 950, x: 0.6, type: 'tracker' },
        { y: 1200, x: 0.15, type: 'tracker' },
        { y: 1200, x: 0.5, type: 'tracker' },
        { y: 1200, x: 0.85, type: 'tracker' },
        { y: 1450, x: 0.3, type: 'tracker' },
        { y: 1450, x: 0.7, type: 'tracker' },
        { y: 1700, x: 0.5, type: 'tracker' },
        { y: 1700, x: 0.2, type: 'tracker' },
        { y: 1700, x: 0.8, type: 'tracker' },
        { y: 2100, x: 0.5, type: 'tracker' },
        { y: 2300, x: 0.25, type: 'tracker' },
        { y: 2500, x: 0.75, type: 'tracker' },
        { y: 2850, x: 0.3, type: 'tracker' },
        { y: 2850, x: 0.7, type: 'tracker' },
        { y: 3100, x: 0.5, type: 'tracker' },
        { y: 3100, x: 0.2, type: 'tracker' },
        { y: 3100, x: 0.8, type: 'tracker' },
        { y: 3300, x: 0.4, type: 'tracker' },
        { y: 3300, x: 0.6, type: 'tracker' },
      ],
      pills: [
        { y: 550, x: 0.5, pillType: 'gold' },
        { y: 1600, x: 0.5, pillType: 'lightning' },
        { y: 2700, x: 0.5, pillType: 'gold' },
      ],
    },

    // -- Section 3: Warp — tight corridor finale --
    {
      length: 3000,
      background: 'warp',
      walls: [
        { y: 2200, gapLeft: W * 0.25, gapRight: W * 0.75 },
        { y: 2400, gapLeft: W * 0.1, gapRight: W * 0.5 },
        { y: 2600, gapLeft: W * 0.5, gapRight: W * 0.9 },
        { y: 2800, gapLeft: W * 0.3, gapRight: W * 0.7 },
      ],
      enemies: [
        { y: 200, x: 0.5, type: 'tracker' },
        { y: 400, x: 0.3, type: 'tracker' },
        { y: 400, x: 0.7, type: 'tracker' },
        { y: 600, x: 0.5, type: 'tracker' },
        { y: 800, x: 0.4, type: 'tracker' },
        { y: 800, x: 0.6, type: 'tracker' },
        { y: 1000, x: 0.2, type: 'tracker' },
        { y: 1000, x: 0.5, type: 'tracker' },
        { y: 1000, x: 0.8, type: 'tracker' },
        { y: 1250, x: 0.3, type: 'tracker' },
        { y: 1250, x: 0.7, type: 'tracker' },
        { y: 1500, x: 0.5, type: 'tracker' },
        { y: 1500, x: 0.15, type: 'tracker' },
        { y: 1500, x: 0.85, type: 'tracker' },
        { y: 1750, x: 0.4, type: 'tracker' },
        { y: 1750, x: 0.6, type: 'tracker' },
        { y: 2000, x: 0.5, type: 'tracker' },
        { y: 2300, x: 0.5, type: 'tracker' },
        { y: 2700, x: 0.5, type: 'tracker' },
      ],
      pills: [
        { y: 500, x: 0.5, pillType: 'gold' },
        { y: 1400, x: 0.5, pillType: 'blue' },
        { y: 1900, x: 0.5, pillType: 'gold' },
      ],
    },
  ],
};

export const ALL_MAPS: GameMap[] = [MAP_TUTORIAL];
