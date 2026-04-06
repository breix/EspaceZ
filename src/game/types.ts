// ============================================================
// VOIDRUN — Core types
// ============================================================

export interface Vec2 {
  x: number;
  y: number;
}

export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
}

export interface PlayerState extends Entity {
  invincibleTimer: number;
  fireCooldown: number;
  lives: number;
  score: number;
  /** Current power level (0 = base, up to MAX_LEVEL) */
  powerLevel: number;
  /** Extra gold pills collected beyond max level — grows ship + bullets with no cap */
  overcharge: number;
  /** Energy charge (0–1). Shooting drains it, recharges automatically. */
  energy: number;
}

export interface Bullet extends Entity {
  dy: number;
  dx: number;
  mega: boolean;
  /** Sine-wave motion for helix/tsunami bullets */
  sine?: { amplitude: number; frequency: number; phase: number; direction: number };
}

export type EnemyType = 'tracker' | 'zigzag' | 'tank' | 'shooter' | 'bomber' | 'phantom';

export interface Enemy extends Entity {
  hp: number;
  speed: number;
  type: EnemyType;
  /** Tracker: direction toward player at spawn */
  trackDir: number;
  trackSpeed: number;
  trackTimer: number;
  /** Zigzag/phantom: sine-wave phase */
  sinePhase: number;
  /** Shooter/bomber/phantom: cooldown until next shot */
  shootCooldown: number;
}

export type PillType = 'gold' | 'blue' | 'lightning';

export interface Pill extends Entity {
  pillType: PillType;
  speed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface Star {
  x: number;
  y: number;
  layer: number;
}

export interface WallSegment {
  y: number;
  gapLeft: number;
  gapRight: number;
}

export interface EnemySpawn {
  y: number;
  x: number;
  type: EnemyType;
}

export interface EnemyBullet {
  x: number;
  y: number;
  dx: number;
  dy: number;
  active: boolean;
}

export interface PillSpawn {
  y: number;
  x: number;
  pillType: PillType;
}

export interface MapSection {
  length: number;
  background: 'void' | 'nebula' | 'deepspace' | 'warp';
  walls: WallSegment[];
  enemies: EnemySpawn[];
  pills: PillSpawn[];
}

export interface GameMap {
  name: string;
  sections: MapSection[];
}

export interface Boss {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  active: boolean;
  /** Current attack pattern index */
  pattern: number;
  /** Timer for current pattern */
  patternTimer: number;
  /** General-purpose shoot cooldown */
  shootCooldown: number;
  /** Drift direction (1 or -1) */
  driftDir: number;
  /** Flash timer when hit */
  hitFlash: number;
}

export type GamePhase = 'menu' | 'playing' | 'gameover' | 'victory';

/** A wall that has been spawned and is scrolling down the screen */
export interface ActiveWall {
  /** Screen-space Y (starts at -20, moves down) */
  y: number;
  gapLeft: number;
  gapRight: number;
  active: boolean;
}

export interface GameState {
  phase: GamePhase;
  player: PlayerState;
  bullets: Bullet[];
  enemies: Enemy[];
  enemyBullets: EnemyBullet[];
  pills: Pill[];
  boss: Boss | null;
  bossSpawned: boolean;
  particles: Particle[];
  stars: Star[];
  scrollY: number;
  scrollSpeed: number;
  currentMap: GameMap;
  sectionIndex: number;
  sectionY: number;
  activeWalls: ActiveWall[];
  /** Tracks which spawns have already fired per section (reset on section change) */
  spawnedEnemies: Set<number>;
  spawnedPills: Set<number>;
  spawnedWalls: Set<number>;
  time: number;
  canvasHeight: number;
}

export interface TouchState {
  touching: boolean;
  startX: number;
  currentX: number;
  isTap: boolean;
  tapTimer: number;
  moved: boolean;
}
