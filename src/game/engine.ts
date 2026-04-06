// ============================================================
// VOIDRUN — Game engine
// ============================================================

import {
  GAME, PLAYER, BULLET, ENEMIES, ENEMY_BULLET, BOSS, EXPLOSION, STAR_LAYERS,
  SHIP_LEVELS, WEAPON_PATTERNS, PILL,
} from './config';
import { MAP_TUTORIAL } from './maps';
import type {
  GameState, Bullet, Enemy, EnemyType, EnemyBullet, Boss,
  Particle, Star, Pill, ActiveWall, TouchState,
} from './types';

// -----------------------------------------------------------
// Helpers
// -----------------------------------------------------------

function shipStats(level: number) {
  return SHIP_LEVELS[Math.min(level, SHIP_LEVELS.length - 1)];
}

function createStars(w: number, h: number): Star[] {
  const stars: Star[] = [];
  for (let li = 0; li < STAR_LAYERS.length; li++) {
    const layer = STAR_LAYERS[li];
    for (let i = 0; i < layer.count; i++) {
      stars.push({ x: Math.random() * w, y: Math.random() * h, layer: li });
    }
  }
  return stars;
}

// -----------------------------------------------------------
// Init / Reset
// -----------------------------------------------------------

export function createInitialState(canvasW: number, canvasH: number): GameState {
  const s = shipStats(0);
  return {
    phase: 'menu',
    player: {
      x: canvasW / 2, y: canvasH - PLAYER.BOTTOM_OFFSET,
      width: s.width, height: s.height, active: false,
      invincibleTimer: 0, fireCooldown: 0,
      lives: PLAYER.LIVES, score: 0, powerLevel: 0, overcharge: 0, energy: 1,
    },
    bullets: [], enemies: [], enemyBullets: [], pills: [],
    boss: null, bossSpawned: false,
    particles: [], stars: createStars(canvasW, canvasH),
    scrollY: 0, scrollSpeed: GAME.SCROLL_SPEED,
    currentMap: MAP_TUTORIAL, sectionIndex: 0, sectionY: 0,
    activeWalls: [],
    spawnedEnemies: new Set(), spawnedPills: new Set(), spawnedWalls: new Set(),
    time: 0, canvasHeight: canvasH,
  };
}

export function resetGame(state: GameState, canvasW: number, canvasH: number) {
  const s = shipStats(0);
  Object.assign(state.player, {
    x: canvasW / 2, y: canvasH - PLAYER.BOTTOM_OFFSET,
    width: s.width, height: s.height, active: true,
    invincibleTimer: PLAYER.INVINCIBLE_TIME, fireCooldown: 0,
    lives: PLAYER.LIVES, score: 0, powerLevel: 0, overcharge: 0, energy: 1,
  });
  state.phase = 'playing';
  state.bullets = []; state.enemies = []; state.enemyBullets = [];
  state.pills = []; state.particles = [];
  state.boss = null; state.bossSpawned = false;
  state.scrollY = 0; state.scrollSpeed = GAME.SCROLL_SPEED;
  state.sectionIndex = 0; state.sectionY = 0;
  state.activeWalls = [];
  state.spawnedEnemies = new Set(); state.spawnedPills = new Set(); state.spawnedWalls = new Set();
  state.canvasHeight = canvasH; state.time = 0;
}

// -----------------------------------------------------------
// Player weapons (8 patterns)
// -----------------------------------------------------------

function spawnBullets(state: GameState) {
  const p = state.player;
  const level = Math.min(p.powerLevel, WEAPON_PATTERNS.length - 1);
  const pattern = WEAPON_PATTERNS[level];
  const s = shipStats(p.powerLevel);
  const oc = p.overcharge;
  const bScale = 1 + oc * 0.25;
  const hw = (s.width + oc * 8) / 2;
  const topY = p.y - (s.height + oc * 8) / 2;
  const t = state.time;

  switch (pattern) {
    case 'needle':
      pushBullet(state, p.x, topY, 0, -BULLET.SPEED, false);
      break;
    case 'twin':
      pushBullet(state, p.x - hw * 0.4, topY, 0, -BULLET.SPEED, false);
      pushBullet(state, p.x + hw * 0.4, topY, 0, -BULLET.SPEED, false);
      break;
    case 'trident': {
      const a = 0.2;
      pushBullet(state, p.x, topY, 0, -BULLET.SPEED, false);
      pushBullet(state, p.x - hw * 0.3, topY, -Math.sin(a) * BULLET.SPEED, -Math.cos(a) * BULLET.SPEED, false);
      pushBullet(state, p.x + hw * 0.3, topY, Math.sin(a) * BULLET.SPEED, -Math.cos(a) * BULLET.SPEED, false);
      break;
    }
    case 'gatling': {
      const jitter = (Math.random() - 0.5) * 60;
      pushBullet(state, p.x + (Math.random() - 0.5) * hw * 0.4, topY, jitter, -BULLET.SPEED * 1.15, false);
      break;
    }
    case 'helix':
      state.bullets.push({
        x: p.x - 4, y: topY, width: BULLET.WIDTH * bScale, height: BULLET.HEIGHT * bScale,
        active: true, dx: 0, dy: -BULLET.SPEED, mega: false,
        sine: { amplitude: 60, frequency: 8, phase: t * 8, direction: 1 },
      }, {
        x: p.x + 4, y: topY, width: BULLET.WIDTH * bScale, height: BULLET.HEIGHT * bScale,
        active: true, dx: 0, dy: -BULLET.SPEED, mega: false,
        sine: { amplitude: 60, frequency: 8, phase: t * 8, direction: -1 },
      });
      break;
    case 'nova': {
      const count = 7, arc = 0.8;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (i - (count - 1) / 2) * (arc / (count - 1));
        const spd = BULLET.SPEED * 0.9;
        pushBullet(state, p.x, topY, Math.cos(angle) * spd, Math.sin(angle) * spd, false);
      }
      break;
    }
    case 'tsunami': {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 8;
        state.bullets.push({
          x: p.x + offset, y: topY, width: (BULLET.WIDTH + 1) * bScale, height: BULLET.HEIGHT * bScale,
          active: true, dx: 0, dy: -BULLET.SPEED * 0.85, mega: false,
          sine: { amplitude: 30 + Math.abs(offset) * 0.8, frequency: 6, phase: t * 6 + i * 0.7, direction: i % 2 === 0 ? 1 : -1 },
        });
      }
      break;
    }
    case 'annihilator': {
      pushBullet(state, p.x, topY, 0, -BULLET.SPEED * 0.7, true);
      const da = 0.35;
      pushBullet(state, p.x - hw * 0.5, topY + 4, -Math.sin(da) * BULLET.SPEED, -Math.cos(da) * BULLET.SPEED, false);
      pushBullet(state, p.x + hw * 0.5, topY + 4, Math.sin(da) * BULLET.SPEED, -Math.cos(da) * BULLET.SPEED, false);
      const da2 = 0.6;
      pushBullet(state, p.x - hw * 0.7, topY + 10, -Math.sin(da2) * BULLET.SPEED * 0.8, -Math.cos(da2) * BULLET.SPEED * 0.8, false);
      pushBullet(state, p.x + hw * 0.7, topY + 10, Math.sin(da2) * BULLET.SPEED * 0.8, -Math.cos(da2) * BULLET.SPEED * 0.8, false);
      break;
    }
  }
}

function pushBullet(state: GameState, x: number, y: number, dx: number, dy: number, mega: boolean) {
  const oc = state.player.overcharge;
  const bScale = 1 + oc * 0.25;
  state.bullets.push({
    x, y,
    width: (mega ? BULLET.MEGA_WIDTH : BULLET.WIDTH) * bScale,
    height: (mega ? BULLET.MEGA_HEIGHT : BULLET.HEIGHT) * bScale,
    active: true, dx, dy, mega,
  });
}

// -----------------------------------------------------------
// Enemy spawning
// -----------------------------------------------------------

function resolveEnemyType(mapType: EnemyType, gameTime: number): EnemyType {
  if (mapType !== 'tracker') return mapType;
  const unlocked: EnemyType[] = ['tracker'];
  if (gameTime >= ENEMIES.zigzag.unlockTime)  unlocked.push('zigzag');
  if (gameTime >= ENEMIES.tank.unlockTime)    unlocked.push('tank');
  if (gameTime >= ENEMIES.shooter.unlockTime) unlocked.push('shooter');
  if (gameTime >= ENEMIES.bomber.unlockTime)  unlocked.push('bomber');
  if (gameTime >= ENEMIES.phantom.unlockTime) unlocked.push('phantom');
  if (unlocked.length > 1 && Math.random() < 0.4) return unlocked[unlocked.length - 1];
  return unlocked[Math.floor(Math.random() * unlocked.length)];
}

function spawnEnemy(state: GameState, worldX: number, screenY: number, mapType: EnemyType) {
  const type = resolveEnemyType(mapType, state.time);
  const cfg = ENEMIES[type];
  const dir = state.player.x > worldX ? 1 : state.player.x < worldX ? -1 : 0;
  state.enemies.push({
    x: worldX, y: screenY, width: cfg.width, height: cfg.height,
    active: true, hp: cfg.hp, speed: cfg.speed, type,
    trackDir: dir, trackSpeed: type === 'tracker' ? 80 : 0,
    trackTimer: type === 'tracker' ? 1.2 : 0,
    sinePhase: Math.random() * Math.PI * 2,
    shootCooldown: 1.0 + Math.random() * 0.5,
  });
}

function spawnPill(state: GameState, worldX: number, screenY: number, pillType: 'gold' | 'blue' | 'lightning') {
  state.pills.push({
    x: worldX, y: screenY, width: PILL.WIDTH, height: PILL.HEIGHT,
    active: true, pillType, speed: PILL.SPEED,
  });
}

function spawnExplosion(state: GameState, x: number, y: number, color: string, count: number = EXPLOSION.PARTICLES) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = EXPLOSION.SPEED * (0.3 + Math.random() * 0.7);
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: EXPLOSION.LIFETIME, maxLife: EXPLOSION.LIFETIME, color,
      size: EXPLOSION.SIZE * (0.5 + Math.random()),
    });
  }
}

function spawnPickupEffect(state: GameState, x: number, y: number, color: string) {
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    const speed = 120 + Math.random() * 60;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.4, maxLife: 0.4, color, size: 2,
    });
  }
}

// -----------------------------------------------------------
// Enemy AI shooting
// -----------------------------------------------------------

function enemyShoot(state: GameState, e: Enemy) {
  const dx = state.player.x - e.x;
  const dy = state.player.y - e.y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = dx / dist, ny = dy / dist;
  const spd = ENEMY_BULLET.SPEED;

  switch (e.type) {
    case 'shooter':
      state.enemyBullets.push({ x: e.x, y: e.y + e.height / 2, dx: nx * spd, dy: ny * spd, active: true });
      break;
    case 'bomber':
      for (let i = -1; i <= 1; i++) {
        const spread = i * 0.25;
        const sdx = nx * Math.cos(spread) - ny * Math.sin(spread);
        const sdy = nx * Math.sin(spread) + ny * Math.cos(spread);
        state.enemyBullets.push({ x: e.x, y: e.y + e.height / 2, dx: sdx * spd * 0.9, dy: sdy * spd * 0.9, active: true });
      }
      break;
    case 'phantom':
      state.enemyBullets.push({ x: e.x, y: e.y + e.height / 2, dx: nx * spd * 1.3, dy: ny * spd * 1.3, active: true });
      break;
  }
}

// -----------------------------------------------------------
// Boss logic
// -----------------------------------------------------------

function spawnBoss(state: GameState, canvasW: number): Boss {
  return {
    x: canvasW / 2, y: -80,
    hp: BOSS.HP, maxHp: BOSS.HP,
    active: true, pattern: 0, patternTimer: 0,
    shootCooldown: 0, driftDir: 1, hitFlash: 0,
  };
}

/**
 * Boss attack patterns:
 * 0 — Spiral: rotating stream of bullets
 * 1 — Rain: rapid vertical bullets across width
 * 2 — Aimed burst: fast aimed triple shots
 * 3 — Wave wall: horizontal line of bullets with gap
 */
function updateBoss(state: GameState, dt: number, canvasW: number, canvasH: number) {
  const boss = state.boss;
  if (!boss || !boss.active) return;

  // Entrance: slide down to position
  if (boss.y < BOSS.Y_POS) {
    boss.y += 40 * dt;
    return;
  }

  // Drift left/right
  boss.x += boss.driftDir * BOSS.DRIFT_SPEED * dt;
  if (boss.x > canvasW - BOSS.WIDTH / 2 - 10) boss.driftDir = -1;
  if (boss.x < BOSS.WIDTH / 2 + 10) boss.driftDir = 1;

  // Pattern timer
  boss.patternTimer += dt;
  if (boss.patternTimer > BOSS.PATTERN_DURATION) {
    boss.patternTimer = 0;
    boss.pattern = (boss.pattern + 1) % 4;
  }

  // Hit flash decay
  if (boss.hitFlash > 0) boss.hitFlash -= dt;

  // Shoot based on pattern
  boss.shootCooldown -= dt;
  if (boss.shootCooldown > 0) return;

  const bx = boss.x;
  const by = boss.y + BOSS.HEIGHT / 2;
  const spd = ENEMY_BULLET.SPEED;

  switch (boss.pattern) {
    case 0: {
      // Spiral: 2 bullets rotating around boss
      const angle = state.time * 3;
      for (let i = 0; i < 2; i++) {
        const a = angle + i * Math.PI;
        state.enemyBullets.push({
          x: bx + Math.cos(a) * 30, y: by + Math.sin(a) * 10,
          dx: Math.cos(a) * spd * 0.7, dy: Math.sin(a) * spd * 0.7 + spd * 0.3,
          active: true,
        });
      }
      boss.shootCooldown = 0.08;
      break;
    }
    case 1: {
      // Rain: random vertical bullets
      for (let i = 0; i < 3; i++) {
        const rx = bx + (Math.random() - 0.5) * BOSS.WIDTH * 0.8;
        state.enemyBullets.push({
          x: rx, y: by, dx: (Math.random() - 0.5) * 30, dy: spd * 0.8, active: true,
        });
      }
      boss.shootCooldown = 0.15;
      break;
    }
    case 2: {
      // Aimed burst: 3 fast shots toward player
      const dx = state.player.x - bx;
      const dy = state.player.y - by;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = dx / dist, ny = dy / dist;
      for (let i = -1; i <= 1; i++) {
        const spread = i * 0.15;
        const sdx = nx * Math.cos(spread) - ny * Math.sin(spread);
        const sdy = nx * Math.sin(spread) + ny * Math.cos(spread);
        state.enemyBullets.push({
          x: bx, y: by, dx: sdx * spd * 1.1, dy: sdy * spd * 1.1, active: true,
        });
      }
      boss.shootCooldown = 0.4;
      break;
    }
    case 3: {
      // Wave wall: line of bullets with a gap at player's x
      const gap = state.player.x;
      const gapSize = 50;
      for (let wx = 20; wx < canvasW; wx += 25) {
        if (Math.abs(wx - gap) < gapSize) continue;
        state.enemyBullets.push({
          x: wx, y: by, dx: 0, dy: spd * 0.6, active: true,
        });
      }
      boss.shootCooldown = 0.8;
      break;
    }
  }
}

// -----------------------------------------------------------
// Collision helpers
// -----------------------------------------------------------

function circlesOverlap(ax: number, ay: number, ar: number, bx: number, by: number, br: number) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy < (ar + br) * (ar + br);
}

function pointInWall(x: number, wall: ActiveWall, tolerance: number): boolean {
  return x - tolerance < wall.gapLeft || x + tolerance > wall.gapRight;
}

// -----------------------------------------------------------
// Main update
// -----------------------------------------------------------

export function update(state: GameState, dt: number, touch: TouchState, canvasW: number, canvasH: number) {
  if (state.phase !== 'playing') {
    state.time += dt;
    return;
  }

  state.time += dt;

  // -- Scroll (slower during boss fight) --
  const bossActive = state.boss?.active;
  if (!bossActive) {
    state.scrollY += state.scrollSpeed * dt;
    state.scrollSpeed += GAME.SCROLL_ACCEL * dt;
  }

  // -- Section progression --
  if (!bossActive) {
    state.sectionY += state.scrollSpeed * dt;
    const currentSection = state.currentMap.sections[state.sectionIndex];
    if (currentSection && state.sectionY >= currentSection.length) {
      state.sectionY -= currentSection.length;
      state.sectionIndex++;
      if (state.sectionIndex >= state.currentMap.sections.length) {
        state.sectionIndex = 0;
      }
      state.spawnedEnemies.clear();
      state.spawnedPills.clear();
      state.spawnedWalls.clear();
    }
  }

  // -- Spawn boss --
  if (!state.bossSpawned && state.time >= BOSS.SPAWN_TIME) {
    state.bossSpawned = true;
    state.boss = spawnBoss(state, canvasW);
    // Clear regular enemies for the fight
    state.enemies = [];
  }

  // -- Spawn from map (only when no boss) --
  if (!bossActive) {
    const section = state.currentMap.sections[state.sectionIndex];
    if (section) {
      for (let i = 0; i < section.enemies.length; i++) {
        if (state.spawnedEnemies.has(i)) continue;
        if (section.enemies[i].y <= state.sectionY) {
          state.spawnedEnemies.add(i);
          spawnEnemy(state, section.enemies[i].x * canvasW, -10, section.enemies[i].type);
        }
      }
      for (let i = 0; i < section.pills.length; i++) {
        if (state.spawnedPills.has(i)) continue;
        if (section.pills[i].y <= state.sectionY) {
          state.spawnedPills.add(i);
          spawnPill(state, section.pills[i].x * canvasW, -10, section.pills[i].pillType);
        }
      }
      for (let i = 0; i < section.walls.length; i++) {
        if (state.spawnedWalls.has(i)) continue;
        if (section.walls[i].y <= state.sectionY) {
          state.spawnedWalls.add(i);
          const scale = canvasW / GAME.WIDTH;
          state.activeWalls.push({
            y: -20, gapLeft: section.walls[i].gapLeft * scale, gapRight: section.walls[i].gapRight * scale, active: true,
          });
        }
      }
    }
  }

  // -- Move walls down --
  for (const wall of state.activeWalls) {
    if (!wall.active) continue;
    wall.y += state.scrollSpeed * dt;
    if (wall.y > canvasH + 50) wall.active = false;
  }

  // -- Player movement --
  const player = state.player;
  if (touch.touching && touch.moved) {
    const deltaX = (touch.currentX - touch.startX) * 1.8;
    player.x += deltaX;
    touch.startX = touch.currentX;
  }
  const s = shipStats(player.powerLevel);
  const oc = player.overcharge;
  const ocScale = oc * 8;
  player.width = s.width + ocScale;
  player.height = s.height + ocScale;
  player.x = Math.max(player.width / 2, Math.min(canvasW - player.width / 2, player.x));
  player.y = canvasH - PLAYER.BOTTOM_OFFSET;
  if (player.invincibleTimer > 0) player.invincibleTimer -= dt;

  // -- Energy recharge --
  player.energy = Math.min(1, player.energy + PLAYER.ENERGY_RECHARGE * dt);

  // -- Shooting (requires energy) --
  const fireRate = s.fireRate;
  const energyCost = PLAYER.ENERGY_COST_BASE * (1 + player.powerLevel * 0.3);
  player.fireCooldown -= dt;
  if (touch.isTap && player.fireCooldown <= 0 && player.energy >= energyCost) {
    spawnBullets(state);
    player.fireCooldown = 1 / fireRate;
    player.energy -= energyCost;
    touch.isTap = false;
  }
  if (touch.touching && !touch.moved && player.fireCooldown <= 0 && player.energy >= energyCost) {
    touch.tapTimer += dt;
    if (touch.tapTimer > 0.15) {
      spawnBullets(state);
      player.fireCooldown = 1 / fireRate;
      player.energy -= energyCost;
    }
  }

  // -- Player bullets --
  for (const b of state.bullets) {
    if (!b.active) continue;
    if (b.sine) {
      b.x += b.sine.direction * Math.cos(b.sine.phase + b.y * 0.04 * b.sine.frequency) * b.sine.amplitude * dt * b.sine.frequency;
    }
    b.x += b.dx * dt;
    b.y += b.dy * dt;
    if (b.y < -30 || b.y > canvasH + 30 || b.x < -40 || b.x > canvasW + 40) b.active = false;
  }

  // -- Enemies --
  for (const e of state.enemies) {
    if (!e.active) continue;
    switch (e.type) {
      case 'tracker':
        e.y += e.speed * dt;
        if (e.trackTimer > 0) { e.x += e.trackDir * e.trackSpeed * dt; e.trackTimer -= dt; }
        break;
      case 'zigzag':
        e.y += e.speed * dt;
        e.sinePhase += dt * 5;
        e.x += Math.sin(e.sinePhase) * 120 * dt;
        break;
      case 'tank':
        e.y += e.speed * dt;
        break;
      case 'shooter':
        e.y += e.speed * dt;
        e.shootCooldown -= dt;
        if (e.shootCooldown <= 0 && e.y > 30 && e.y < canvasH * 0.6) { enemyShoot(state, e); e.shootCooldown = 1.8; }
        break;
      case 'bomber':
        e.y += e.speed * dt;
        e.shootCooldown -= dt;
        if (e.shootCooldown <= 0 && e.y > 30 && e.y < canvasH * 0.5) { enemyShoot(state, e); e.shootCooldown = 2.5; }
        break;
      case 'phantom':
        e.y += e.speed * dt;
        e.sinePhase += dt * 7;
        e.x += Math.sin(e.sinePhase) * 150 * dt;
        e.shootCooldown -= dt;
        if (e.shootCooldown <= 0 && e.y > 30 && e.y < canvasH * 0.6) { enemyShoot(state, e); e.shootCooldown = 1.2; }
        break;
    }
    if (e.y > canvasH + 40) e.active = false;
    e.x = Math.max(-20, Math.min(canvasW + 20, e.x));
  }

  // -- Boss --
  updateBoss(state, dt, canvasW, canvasH);

  // -- Enemy bullets --
  for (const eb of state.enemyBullets) {
    if (!eb.active) continue;
    eb.x += eb.dx * dt;
    eb.y += eb.dy * dt;
    if (eb.y < -20 || eb.y > canvasH + 20 || eb.x < -20 || eb.x > canvasW + 20) eb.active = false;
  }

  // -- Pills --
  for (const pill of state.pills) {
    if (!pill.active) continue;
    pill.y += pill.speed * dt;
    if (pill.y > canvasH + 40) pill.active = false;
  }

  // -- Particles --
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.96; p.vy *= 0.96; p.life -= dt;
  }
  state.particles = state.particles.filter(p => p.life > 0);

  // -- Collision: player bullets vs enemies --
  for (const b of state.bullets) {
    if (!b.active) continue;
    const br = Math.max(b.width, b.height) / 2;
    for (const e of state.enemies) {
      if (!e.active) continue;
      const cfg = ENEMIES[e.type];
      if (circlesOverlap(b.x, b.y, br, e.x, e.y, cfg.hitbox)) {
        if (!b.mega) b.active = false;
        e.hp--;
        if (e.hp <= 0) { e.active = false; player.score += cfg.score; spawnExplosion(state, e.x, e.y, cfg.color); }
        if (!b.mega) break;
      }
    }
  }

  // -- Collision: player bullets vs boss --
  if (state.boss?.active) {
    const boss = state.boss;
    const bossHw = BOSS.WIDTH / 2;
    const bossHh = BOSS.HEIGHT / 2;
    for (const b of state.bullets) {
      if (!b.active) continue;
      // Rectangle collision for boss
      if (b.x > boss.x - bossHw && b.x < boss.x + bossHw &&
          b.y > boss.y - bossHh && b.y < boss.y + bossHh) {
        if (!b.mega) b.active = false;
        boss.hp--;
        boss.hitFlash = 0.1;
        if (boss.hp <= 0) {
          boss.active = false;
          player.score += BOSS.SCORE;
          // Massive explosion
          for (let i = 0; i < 5; i++) {
            const ex = boss.x + (Math.random() - 0.5) * BOSS.WIDTH;
            const ey = boss.y + (Math.random() - 0.5) * BOSS.HEIGHT;
            spawnExplosion(state, ex, ey, BOSS.COLOR, 20);
          }
          state.phase = 'victory';
        }
        if (!b.mega) break;
      }
    }
  }

  // -- Collision: player vs pills --
  const pHitbox = s.hitbox + oc * 3;
  for (const pill of state.pills) {
    if (!pill.active) continue;
    if (circlesOverlap(player.x, player.y, pHitbox + 4, pill.x, pill.y, PILL.HITBOX)) {
      pill.active = false;
      switch (pill.pillType) {
        case 'gold':
          if (player.powerLevel < PLAYER.MAX_LEVEL) {
            player.powerLevel++;
          } else {
            player.overcharge++;
          }
          spawnPickupEffect(state, pill.x, pill.y, PILL.GOLD_COLOR);
          player.score += 50;
          break;
        case 'blue':
          if (player.powerLevel > 0) { player.powerLevel--; spawnPickupEffect(state, pill.x, pill.y, PILL.BLUE_COLOR); }
          break;
        case 'lightning':
          player.powerLevel = 0; player.overcharge = 0;
          spawnPickupEffect(state, pill.x, pill.y, PILL.LIGHTNING_COLOR);
          break;
      }
    }
  }

  // -- Collision: player vs enemies --
  if (player.invincibleTimer <= 0) {
    for (const e of state.enemies) {
      if (!e.active) continue;
      const cfg = ENEMIES[e.type];
      if (circlesOverlap(player.x, player.y, pHitbox, e.x, e.y, cfg.hitbox)) {
        e.active = false; spawnExplosion(state, e.x, e.y, cfg.color);
        hitPlayer(state, canvasW, canvasH);
        break;
      }
    }
  }

  // -- Collision: player vs enemy bullets --
  if (player.invincibleTimer <= 0) {
    for (const eb of state.enemyBullets) {
      if (!eb.active) continue;
      if (circlesOverlap(player.x, player.y, pHitbox, eb.x, eb.y, 4)) {
        eb.active = false;
        spawnExplosion(state, player.x, player.y, ENEMY_BULLET.COLOR);
        hitPlayer(state, canvasW, canvasH);
        break;
      }
    }
  }

  // -- Collision: player vs walls --
  if (player.invincibleTimer <= 0) {
    for (const wall of state.activeWalls) {
      if (!wall.active) continue;
      if (Math.abs(wall.y - player.y) < 25) {
        if (pointInWall(player.x, wall, pHitbox)) {
          spawnExplosion(state, player.x, player.y, PLAYER.COLOR);
          hitPlayer(state, canvasW, canvasH);
          break;
        }
      }
    }
  }

  // -- Collision: player vs boss body --
  if (player.invincibleTimer <= 0 && state.boss?.active) {
    const boss = state.boss;
    const bossHw = BOSS.WIDTH / 2;
    const bossHh = BOSS.HEIGHT / 2;
    if (player.x + pHitbox > boss.x - bossHw && player.x - pHitbox < boss.x + bossHw &&
        player.y + pHitbox > boss.y - bossHh && player.y - pHitbox < boss.y + bossHh) {
      spawnExplosion(state, player.x, player.y, PLAYER.COLOR);
      hitPlayer(state, canvasW, canvasH);
    }
  }

  // -- Cleanup --
  state.bullets = state.bullets.filter(b => b.active);
  state.enemies = state.enemies.filter(e => e.active);
  state.enemyBullets = state.enemyBullets.filter(eb => eb.active);
  state.pills = state.pills.filter(p => p.active);
  state.activeWalls = state.activeWalls.filter(w => w.active);
}

function hitPlayer(state: GameState, canvasW: number, canvasH: number) {
  state.player.lives--;
  if (state.player.powerLevel > 0) state.player.powerLevel--;
  if (state.player.lives <= 0) {
    state.player.active = false;
    state.phase = 'gameover';
  } else {
    state.player.invincibleTimer = PLAYER.INVINCIBLE_TIME;
    state.player.x = canvasW / 2;
  }
}
