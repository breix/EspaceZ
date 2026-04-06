// ============================================================
// VOIDRUN — Tunable game configuration
// ============================================================

export const GAME = {
  WIDTH: 400,
  SCROLL_SPEED: 120,
  SCROLL_ACCEL: 0.5,
} as const;

export const PLAYER = {
  /** Max power level (0-7 = 8 levels) */
  MAX_LEVEL: 7,
  SPEED: 280,
  BOTTOM_OFFSET: 100,
  COLOR: '#00f0ff',
  GLOW: 12,
  INVINCIBLE_TIME: 10,
  LIVES: 3,
  /** Energy recharge rate per second (0–1 scale) */
  ENERGY_RECHARGE: 0.08,
  /** Energy cost per shot (scales with weapon level) */
  ENERGY_COST_BASE: 0.04,
} as const;

/**
 * Ship stats per level. Each level is a distinct ship class.
 * width/height = visual size, hitbox = collision radius, color = neon tint
 */
export const SHIP_LEVELS = [
  { name: 'DART',        width: 22, height: 30, hitbox: 7,  color: '#00f0ff', fireRate: 5  },
  { name: 'ARROW',       width: 28, height: 36, hitbox: 9,  color: '#00ffcc', fireRate: 6  },
  { name: 'TRIDENT',     width: 36, height: 44, hitbox: 12, color: '#44ff88', fireRate: 5  },
  { name: 'GATLING',     width: 44, height: 52, hitbox: 15, color: '#88ff00', fireRate: 14 },
  { name: 'HELIX',       width: 54, height: 62, hitbox: 18, color: '#ccff00', fireRate: 7  },
  { name: 'NOVA',        width: 64, height: 72, hitbox: 22, color: '#ffaa00', fireRate: 4  },
  { name: 'TSUNAMI',     width: 78, height: 84, hitbox: 26, color: '#ff6600', fireRate: 6  },
  { name: 'ANNIHILATOR', width: 94, height: 98, hitbox: 30, color: '#ff2200', fireRate: 3  },
] as const;

/**
 * Weapon patterns per level — matched by index to SHIP_LEVELS.
 * 0: NEEDLE      — single thin shot
 * 1: TWIN        — two parallel shots
 * 2: TRIDENT     — 3-way spread fan
 * 3: GATLING     — rapid-fire random spread
 * 4: HELIX       — two sine-wave spiraling bullets
 * 5: NOVA        — burst of 7 bullets in a forward arc
 * 6: TSUNAMI     — wide wave of 9 oscillating bullets
 * 7: ANNIHILATOR — thick piercing beam + diagonal side shots
 */
export const WEAPON_PATTERNS = [
  'needle', 'twin', 'trident', 'gatling',
  'helix', 'nova', 'tsunami', 'annihilator',
] as const;

export const BULLET = {
  SPEED: 500,
  WIDTH: 3,
  HEIGHT: 14,
  COLOR: '#f0ff00',
  GLOW: 8,
  MEGA_WIDTH: 16,
  MEGA_HEIGHT: 28,
  MEGA_COLOR: '#ff4400',
  MEGA_GLOW: 16,
} as const;

/** Enemy stats by type. unlockMinute = game-time minute when this type starts appearing */
export const ENEMIES = {
  tracker:  { width: 28, height: 28, speed: 160, hitbox: 12, hp: 1, score: 100, color: '#ff0055', glow: 10, unlockTime: 0   },
  zigzag:   { width: 26, height: 26, speed: 140, hitbox: 11, hp: 1, score: 150, color: '#ff8800', glow: 10, unlockTime: 30  },
  tank:     { width: 36, height: 36, speed: 90,  hitbox: 16, hp: 3, score: 250, color: '#aa44ff', glow: 12, unlockTime: 60  },
  shooter:  { width: 28, height: 28, speed: 120, hitbox: 12, hp: 1, score: 200, color: '#00ff66', glow: 10, unlockTime: 90  },
  bomber:   { width: 32, height: 32, speed: 100, hitbox: 14, hp: 2, score: 300, color: '#ffdd00', glow: 12, unlockTime: 120 },
  phantom:  { width: 24, height: 24, speed: 200, hitbox: 10, hp: 1, score: 350, color: '#ccccff', glow: 14, unlockTime: 150 },
} as const;

export const BOSS = {
  /** Seconds after game start when boss appears (after all enemies unlocked + 60s) */
  SPAWN_TIME: 210, // 150s (all unlocked) + 60s
  WIDTH: 160,
  HEIGHT: 120,
  HP: 300,
  COLOR: '#ff00ff',
  GLOW: 20,
  SCORE: 5000,
  /** Y position (stays near top) */
  Y_POS: 100,
  /** Horizontal drift speed */
  DRIFT_SPEED: 60,
  /** Time between attack pattern switches */
  PATTERN_DURATION: 4,
} as const;

export const ENEMY_BULLET = {
  SPEED: 220,
  WIDTH: 3,
  HEIGHT: 10,
  COLOR: '#ff3333',
  GLOW: 6,
} as const;

export const PILL = {
  WIDTH: 18,
  HEIGHT: 18,
  SPEED: 140,
  HITBOX: 14,
  GOLD_COLOR: '#ffcc00',
  GOLD_GLOW: 12,
  BLUE_COLOR: '#0088ff',
  BLUE_GLOW: 10,
  LIGHTNING_COLOR: '#00ccff',
  LIGHTNING_GLOW: 14,
} as const;

export const OBSTACLE = {
  COLOR: '#8844ff',
  GLOW: 8,
  THICKNESS: 6,
} as const;

export const STAR_LAYERS = [
  { count: 40, speed: 0.3, size: 1, alpha: 0.3 },
  { count: 25, speed: 0.6, size: 1.5, alpha: 0.5 },
  { count: 12, speed: 1.0, size: 2, alpha: 0.8 },
] as const;

export const GRID = {
  COLOR: '#1a0a30',
  H_LINES: 14,
  V_LINES: 9,
  SPEED_MULT: 0.4,
} as const;

export const EXPLOSION = {
  PARTICLES: 12,
  LIFETIME: 0.6,
  SPEED: 200,
  SIZE: 3,
} as const;

export const COLORS = {
  BG: '#050510',
  HUD_TEXT: '#00f0ff',
  HUD_GLOW: 6,
} as const;
