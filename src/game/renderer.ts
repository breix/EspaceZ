// ============================================================
// VOIDRUN — Canvas renderer
// Neon wireframe aesthetic. 8 ship designs, all procedural.
// ============================================================

import {
  PLAYER, BULLET, ENEMIES, ENEMY_BULLET, BOSS, OBSTACLE, PILL,
  SHIP_LEVELS, STAR_LAYERS, GRID, EXPLOSION, COLORS,
} from './config';
import type { GameState, Particle, Star, ActiveWall, Enemy, Boss } from './types';

// -----------------------------------------------------------
// Helpers
// -----------------------------------------------------------

function neon(ctx: CanvasRenderingContext2D, color: string, glow: number) {
  ctx.shadowColor = color;
  ctx.shadowBlur = glow;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
}

function clearNeon(ctx: CanvasRenderingContext2D) {
  ctx.shadowBlur = 0;
}

function shipStats(level: number) {
  return SHIP_LEVELS[Math.min(level, SHIP_LEVELS.length - 1)];
}

// -----------------------------------------------------------
// Background layers
// -----------------------------------------------------------

function drawBackground(ctx: CanvasRenderingContext2D, bg: string, w: number, h: number, time: number) {
  ctx.fillStyle = COLORS.BG;
  ctx.fillRect(0, 0, w, h);
  switch (bg) {
    case 'nebula': {
      const grad = ctx.createRadialGradient(w * 0.3, h * 0.4, 0, w * 0.3, h * 0.4, w * 0.7);
      grad.addColorStop(0, 'rgba(100, 0, 160, 0.08)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const grad2 = ctx.createRadialGradient(w * 0.7, h * 0.6, 0, w * 0.7, h * 0.6, w * 0.5);
      grad2.addColorStop(0, 'rgba(0, 80, 200, 0.06)');
      grad2.addColorStop(1, 'transparent');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case 'deepspace': {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(0, 5, 30, 1)');
      grad.addColorStop(1, 'rgba(5, 0, 20, 1)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case 'warp': {
      ctx.fillStyle = '#020008';
      ctx.fillRect(0, 0, w, h);
      const pulse = 0.5 + 0.5 * Math.sin(time * 2);
      const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.8);
      grad.addColorStop(0, `rgba(80, 0, 120, ${0.05 + pulse * 0.05})`);
      grad.addColorStop(0.5, `rgba(0, 60, 120, ${0.03 + pulse * 0.03})`);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      break;
    }
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, scrollY: number) {
  const offset = (scrollY * GRID.SPEED_MULT) % (h / GRID.H_LINES);
  ctx.strokeStyle = GRID.COLOR;
  ctx.lineWidth = 1;
  const spacing = h / GRID.H_LINES;
  for (let i = -1; i <= GRID.H_LINES + 1; i++) {
    const y = i * spacing + offset;
    ctx.globalAlpha = Math.max(0, Math.min(1, (0.3 + 0.7 * (y / h)) * 0.5));
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const vanishX = w / 2;
  const vanishY = -h * 0.3;
  ctx.globalAlpha = 0.15;
  for (let i = 0; i <= GRID.V_LINES; i++) {
    const bottomX = (i / GRID.V_LINES) * w;
    ctx.beginPath();
    ctx.moveTo(vanishX, vanishY);
    ctx.lineTo(bottomX, h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawStars(ctx: CanvasRenderingContext2D, stars: Star[], w: number, h: number, scrollY: number) {
  for (const star of stars) {
    const layer = STAR_LAYERS[star.layer];
    const y = (star.y + scrollY * layer.speed) % h;
    ctx.globalAlpha = layer.alpha;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(star.x, y, layer.size, layer.size);
  }
  ctx.globalAlpha = 1;
}

// -----------------------------------------------------------
// 8 Ship designs
// -----------------------------------------------------------

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState) {
  const { player, time } = state;
  if (!player.active) return;
  if (player.invincibleTimer > 0 && Math.floor(time * 10) % 2 === 0) return;

  const level = player.powerLevel;
  const s = shipStats(level);
  const cx = player.x;
  const cy = player.y;
  // Use actual player dimensions (includes overcharge growth)
  const hw = player.width / 2;
  const hh = player.height / 2;
  const color = s.color;
  const glow = PLAYER.GLOW + level * 1.5 + player.overcharge * 0.5;
  const ep = 0.6 + 0.4 * Math.sin(time * 20); // engine pulse

  neon(ctx, color, glow);
  ctx.lineWidth = 2;

  switch (level) {
    case 0: {
      // DART — tiny sleek triangle
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.lineTo(cx + hw, cy + hh);
      ctx.lineTo(cx, cy + hh * 0.5);
      ctx.lineTo(cx - hw, cy + hh);
      ctx.closePath();
      ctx.stroke();
      // Single engine
      drawEngine(ctx, cx, cy + hh * 0.5, 3, ep, '#00ffaa');
      break;
    }
    case 1: {
      // ARROW — wider, more defined wings
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.lineTo(cx + hw * 0.4, cy - hh * 0.2);
      ctx.lineTo(cx + hw, cy + hh * 0.6);
      ctx.lineTo(cx + hw * 0.3, cy + hh * 0.3);
      ctx.lineTo(cx, cy + hh * 0.5);
      ctx.lineTo(cx - hw * 0.3, cy + hh * 0.3);
      ctx.lineTo(cx - hw, cy + hh * 0.6);
      ctx.lineTo(cx - hw * 0.4, cy - hh * 0.2);
      ctx.closePath();
      ctx.stroke();
      drawEngine(ctx, cx - hw * 0.15, cy + hh * 0.4, 3, ep, '#00ffcc');
      drawEngine(ctx, cx + hw * 0.15, cy + hh * 0.4, 3, ep, '#00ffcc');
      break;
    }
    case 2: {
      // TRIDENT — three prongs, forked nose
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.lineTo(cx + hw * 0.3, cy - hh * 0.4);
      ctx.lineTo(cx + hw, cy + hh * 0.3);
      ctx.lineTo(cx + hw * 0.8, cy + hh * 0.7);
      ctx.lineTo(cx + hw * 0.25, cy + hh * 0.35);
      ctx.lineTo(cx, cy + hh * 0.6);
      ctx.lineTo(cx - hw * 0.25, cy + hh * 0.35);
      ctx.lineTo(cx - hw * 0.8, cy + hh * 0.7);
      ctx.lineTo(cx - hw, cy + hh * 0.3);
      ctx.lineTo(cx - hw * 0.3, cy - hh * 0.4);
      ctx.closePath();
      ctx.stroke();
      // Wing tip fins
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + hw * 0.9, cy + hh * 0.3);
      ctx.lineTo(cx + hw * 1.15, cy + hh * 0.1);
      ctx.moveTo(cx - hw * 0.9, cy + hh * 0.3);
      ctx.lineTo(cx - hw * 1.15, cy + hh * 0.1);
      ctx.stroke();
      drawEngine(ctx, cx, cy + hh * 0.5, 4, ep, '#44ff88');
      break;
    }
    case 3: {
      // GATLING — boxy, dual engine pods, barrel nose
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy - hh);
      ctx.lineTo(cx + 2, cy - hh);
      ctx.lineTo(cx + hw * 0.3, cy - hh * 0.5);
      ctx.lineTo(cx + hw * 0.3, cy + hh * 0.2);
      ctx.lineTo(cx + hw, cy + hh * 0.2);
      ctx.lineTo(cx + hw, cy + hh * 0.8);
      ctx.lineTo(cx + hw * 0.3, cy + hh * 0.5);
      ctx.lineTo(cx - hw * 0.3, cy + hh * 0.5);
      ctx.lineTo(cx - hw, cy + hh * 0.8);
      ctx.lineTo(cx - hw, cy + hh * 0.2);
      ctx.lineTo(cx - hw * 0.3, cy + hh * 0.2);
      ctx.lineTo(cx - hw * 0.3, cy - hh * 0.5);
      ctx.closePath();
      ctx.stroke();
      // Barrel line
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.lineTo(cx, cy - hh * 0.4);
      ctx.stroke();
      drawEngine(ctx, cx - hw * 0.65, cy + hh * 0.7, 4, ep, '#88ff00');
      drawEngine(ctx, cx + hw * 0.65, cy + hh * 0.7, 4, ep, '#88ff00');
      break;
    }
    case 4: {
      // HELIX — organic curves, double-helix wing motif
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.quadraticCurveTo(cx + hw * 0.6, cy - hh * 0.3, cx + hw, cy + hh * 0.4);
      ctx.lineTo(cx + hw * 0.7, cy + hh * 0.8);
      ctx.quadraticCurveTo(cx + hw * 0.3, cy + hh * 0.3, cx, cy + hh * 0.5);
      ctx.quadraticCurveTo(cx - hw * 0.3, cy + hh * 0.3, cx - hw * 0.7, cy + hh * 0.8);
      ctx.lineTo(cx - hw, cy + hh * 0.4);
      ctx.quadraticCurveTo(cx - hw * 0.6, cy - hh * 0.3, cx, cy - hh);
      ctx.stroke();
      // Spiral detail
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + hw * 0.2, cy - hh * 0.3);
      ctx.quadraticCurveTo(cx + hw * 0.5, cy, cx + hw * 0.2, cy + hh * 0.3);
      ctx.moveTo(cx - hw * 0.2, cy - hh * 0.3);
      ctx.quadraticCurveTo(cx - hw * 0.5, cy, cx - hw * 0.2, cy + hh * 0.3);
      ctx.stroke();
      drawEngine(ctx, cx - hw * 0.35, cy + hh * 0.45, 3, ep, '#ccff00');
      drawEngine(ctx, cx + hw * 0.35, cy + hh * 0.45, 3, ep, '#ccff00');
      drawEngine(ctx, cx, cy + hh * 0.45, 4, ep, '#ccff00');
      break;
    }
    case 5: {
      // NOVA — wide starburst shape, shield ring
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.lineTo(cx + hw * 0.25, cy - hh * 0.4);
      ctx.lineTo(cx + hw * 0.7, cy - hh * 0.3);
      ctx.lineTo(cx + hw * 0.5, cy);
      ctx.lineTo(cx + hw, cy + hh * 0.3);
      ctx.lineTo(cx + hw * 0.5, cy + hh * 0.5);
      ctx.lineTo(cx + hw * 0.3, cy + hh * 0.4);
      ctx.lineTo(cx, cy + hh * 0.6);
      ctx.lineTo(cx - hw * 0.3, cy + hh * 0.4);
      ctx.lineTo(cx - hw * 0.5, cy + hh * 0.5);
      ctx.lineTo(cx - hw, cy + hh * 0.3);
      ctx.lineTo(cx - hw * 0.5, cy);
      ctx.lineTo(cx - hw * 0.7, cy - hh * 0.3);
      ctx.lineTo(cx - hw * 0.25, cy - hh * 0.4);
      ctx.closePath();
      ctx.stroke();
      // Shield arc
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.4 + 0.3 * Math.sin(time * 4);
      ctx.beginPath();
      ctx.arc(cx, cy, hw * 0.85, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawEngine(ctx, cx - hw * 0.25, cy + hh * 0.5, 3, ep, '#ffaa00');
      drawEngine(ctx, cx + hw * 0.25, cy + hh * 0.5, 3, ep, '#ffaa00');
      break;
    }
    case 6: {
      // TSUNAMI — massive double-wing, layered armor plates
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.lineTo(cx + hw * 0.2, cy - hh * 0.6);
      // Right outer wing
      ctx.lineTo(cx + hw * 0.8, cy - hh * 0.3);
      ctx.lineTo(cx + hw, cy + hh * 0.1);
      ctx.lineTo(cx + hw * 0.9, cy + hh * 0.5);
      ctx.lineTo(cx + hw * 0.6, cy + hh * 0.7);
      // Inner right
      ctx.lineTo(cx + hw * 0.3, cy + hh * 0.35);
      ctx.lineTo(cx, cy + hh * 0.55);
      // Inner left
      ctx.lineTo(cx - hw * 0.3, cy + hh * 0.35);
      ctx.lineTo(cx - hw * 0.6, cy + hh * 0.7);
      ctx.lineTo(cx - hw * 0.9, cy + hh * 0.5);
      ctx.lineTo(cx - hw, cy + hh * 0.1);
      ctx.lineTo(cx - hw * 0.8, cy - hh * 0.3);
      ctx.lineTo(cx - hw * 0.2, cy - hh * 0.6);
      ctx.closePath();
      ctx.stroke();
      // Armor plate lines
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + hw * 0.4, cy - hh * 0.1);
      ctx.lineTo(cx + hw * 0.8, cy + hh * 0.3);
      ctx.moveTo(cx - hw * 0.4, cy - hh * 0.1);
      ctx.lineTo(cx - hw * 0.8, cy + hh * 0.3);
      ctx.stroke();
      // 4 engines
      drawEngine(ctx, cx - hw * 0.45, cy + hh * 0.4, 3, ep, '#ff6600');
      drawEngine(ctx, cx - hw * 0.15, cy + hh * 0.5, 4, ep, '#ff6600');
      drawEngine(ctx, cx + hw * 0.15, cy + hh * 0.5, 4, ep, '#ff6600');
      drawEngine(ctx, cx + hw * 0.45, cy + hh * 0.4, 3, ep, '#ff6600');
      break;
    }
    case 7:
    default: {
      // ANNIHILATOR — massive battlecruiser, heavy lines, central cannon
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      // Central cannon
      ctx.moveTo(cx - 3, cy - hh);
      ctx.lineTo(cx + 3, cy - hh);
      ctx.lineTo(cx + hw * 0.15, cy - hh * 0.7);
      // Right side
      ctx.lineTo(cx + hw * 0.5, cy - hh * 0.5);
      ctx.lineTo(cx + hw * 0.9, cy - hh * 0.2);
      ctx.lineTo(cx + hw, cy + hh * 0.2);
      ctx.lineTo(cx + hw * 0.85, cy + hh * 0.6);
      ctx.lineTo(cx + hw * 0.5, cy + hh * 0.7);
      ctx.lineTo(cx + hw * 0.3, cy + hh * 0.45);
      ctx.lineTo(cx, cy + hh * 0.55);
      // Left side
      ctx.lineTo(cx - hw * 0.3, cy + hh * 0.45);
      ctx.lineTo(cx - hw * 0.5, cy + hh * 0.7);
      ctx.lineTo(cx - hw * 0.85, cy + hh * 0.6);
      ctx.lineTo(cx - hw, cy + hh * 0.2);
      ctx.lineTo(cx - hw * 0.9, cy - hh * 0.2);
      ctx.lineTo(cx - hw * 0.5, cy - hh * 0.5);
      ctx.lineTo(cx - hw * 0.15, cy - hh * 0.7);
      ctx.closePath();
      ctx.stroke();
      // Cannon barrel
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh);
      ctx.lineTo(cx, cy - hh - 10);
      ctx.stroke();
      // Wing cannons
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + hw * 0.85, cy - hh * 0.1);
      ctx.lineTo(cx + hw * 1.05, cy - hh * 0.35);
      ctx.moveTo(cx - hw * 0.85, cy - hh * 0.1);
      ctx.lineTo(cx - hw * 1.05, cy - hh * 0.35);
      ctx.stroke();
      // Inner detail
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + hw * 0.3, cy - hh * 0.3);
      ctx.lineTo(cx + hw * 0.7, cy + hh * 0.15);
      ctx.moveTo(cx - hw * 0.3, cy - hh * 0.3);
      ctx.lineTo(cx - hw * 0.7, cy + hh * 0.15);
      ctx.stroke();
      // Shield halo
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.3 + 0.2 * Math.sin(time * 3);
      ctx.beginPath();
      ctx.arc(cx, cy, hw * 0.95, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.globalAlpha = 1;
      // 5 engines
      drawEngine(ctx, cx - hw * 0.55, cy + hh * 0.55, 3, ep, '#ff2200');
      drawEngine(ctx, cx - hw * 0.25, cy + hh * 0.5, 5, ep, '#ff4400');
      drawEngine(ctx, cx, cy + hh * 0.5, 6, ep, '#ff6600');
      drawEngine(ctx, cx + hw * 0.25, cy + hh * 0.5, 5, ep, '#ff4400');
      drawEngine(ctx, cx + hw * 0.55, cy + hh * 0.55, 3, ep, '#ff2200');
      break;
    }
  }

  // Cockpit gem (all levels)
  neon(ctx, color, glow * 0.6);
  ctx.lineWidth = 1;
  const cs = 3 + level * 0.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - cs * 1.5);
  ctx.lineTo(cx + cs, cy);
  ctx.lineTo(cx, cy + cs * 0.5);
  ctx.lineTo(cx - cs, cy);
  ctx.closePath();
  ctx.stroke();

  clearNeon(ctx);
}

function drawEngine(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, pulse: number, color: string) {
  neon(ctx, color, 8 * pulse);
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x, y + size * 2 * pulse);
  ctx.lineTo(x + size, y);
  ctx.stroke();
  clearNeon(ctx);
}

// -----------------------------------------------------------
// Bullets, Enemies, Pills, Walls, Particles
// -----------------------------------------------------------

function drawBullets(ctx: CanvasRenderingContext2D, state: GameState) {
  for (const b of state.bullets) {
    if (!b.active) continue;
    if (b.mega) {
      neon(ctx, BULLET.MEGA_COLOR, BULLET.MEGA_GLOW);
      ctx.fillRect(b.x - b.width / 2, b.y - b.height / 2, b.width, b.height);
      ctx.globalAlpha = 0.5;
      neon(ctx, '#ffcc00', BULLET.MEGA_GLOW * 1.5);
      ctx.fillRect(b.x - b.width / 4, b.y - b.height / 2, b.width / 2, b.height);
      ctx.globalAlpha = 1;
    } else if (b.sine) {
      neon(ctx, '#88ffcc', BULLET.GLOW + 2);
      ctx.fillRect(b.x - b.width / 2, b.y - b.height / 2, b.width, b.height);
    } else {
      neon(ctx, BULLET.COLOR, BULLET.GLOW);
      ctx.fillRect(b.x - b.width / 2, b.y - b.height / 2, b.width, b.height);
      ctx.globalAlpha = 0.4;
      ctx.fillRect(b.x - b.width / 2, b.y + b.height / 2, b.width, b.height * 0.5);
      ctx.globalAlpha = 1;
    }
  }
  clearNeon(ctx);
}

function drawEnemies(ctx: CanvasRenderingContext2D, state: GameState) {
  for (const e of state.enemies) {
    if (!e.active) continue;
    const cfg = ENEMIES[e.type];
    const cx = e.x, cy = e.y;
    const s = cfg.width / 2;

    neon(ctx, cfg.color, cfg.glow);
    ctx.lineWidth = 2;

    switch (e.type) {
      case 'tracker': {
        // Diamond
        ctx.beginPath();
        ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s, cy);
        ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s, cy);
        ctx.closePath(); ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy - s * 0.5); ctx.lineTo(cx, cy + s * 0.5);
        ctx.moveTo(cx - s * 0.5, cy); ctx.lineTo(cx + s * 0.5, cy);
        ctx.stroke();
        break;
      }
      case 'zigzag': {
        // Chevron / V-shape pointing down
        ctx.beginPath();
        ctx.moveTo(cx - s, cy - s * 0.6);
        ctx.lineTo(cx, cy + s * 0.4);
        ctx.lineTo(cx + s, cy - s * 0.6);
        ctx.lineTo(cx + s * 0.6, cy - s * 0.6);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx - s * 0.6, cy - s * 0.6);
        ctx.closePath(); ctx.stroke();
        // Trail lines
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.8, cy - s * 0.2);
        ctx.lineTo(cx - s * 1.1, cy - s);
        ctx.moveTo(cx + s * 0.8, cy - s * 0.2);
        ctx.lineTo(cx + s * 1.1, cy - s);
        ctx.stroke();
        break;
      }
      case 'tank': {
        // Hexagon with thick outline
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6 - Math.PI / 6;
          const px = cx + Math.cos(a) * s;
          const py = cy + Math.sin(a) * s;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
        // Inner ring
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        // Armor dots
        for (let i = 0; i < 3; i++) {
          const a = (Math.PI * 2 * i) / 3;
          ctx.fillRect(cx + Math.cos(a) * s * 0.35 - 1.5, cy + Math.sin(a) * s * 0.35 - 1.5, 3, 3);
        }
        break;
      }
      case 'shooter': {
        // Inverted triangle with gun barrel
        ctx.beginPath();
        ctx.moveTo(cx, cy + s);
        ctx.lineTo(cx + s * 0.8, cy - s * 0.6);
        ctx.lineTo(cx + s * 0.3, cy - s * 0.3);
        ctx.lineTo(cx, cy - s * 0.8);
        ctx.lineTo(cx - s * 0.3, cy - s * 0.3);
        ctx.lineTo(cx - s * 0.8, cy - s * 0.6);
        ctx.closePath(); ctx.stroke();
        // Barrel
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy + s);
        ctx.lineTo(cx, cy + s + 6);
        ctx.stroke();
        break;
      }
      case 'bomber': {
        // Wide flat shape with bomb bays
        ctx.beginPath();
        ctx.moveTo(cx, cy - s * 0.5);
        ctx.lineTo(cx + s, cy);
        ctx.lineTo(cx + s * 0.8, cy + s * 0.6);
        ctx.lineTo(cx + s * 0.3, cy + s * 0.4);
        ctx.lineTo(cx, cy + s * 0.7);
        ctx.lineTo(cx - s * 0.3, cy + s * 0.4);
        ctx.lineTo(cx - s * 0.8, cy + s * 0.6);
        ctx.lineTo(cx - s, cy);
        ctx.closePath(); ctx.stroke();
        // Bomb indicators
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx - s * 0.35, cy + s * 0.2, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + s * 0.35, cy + s * 0.2, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy + s * 0.35, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'phantom': {
        // Ghost outline — flickering
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(state.time * 12 + e.sinePhase);
        ctx.beginPath();
        ctx.moveTo(cx, cy - s);
        ctx.quadraticCurveTo(cx + s, cy - s * 0.3, cx + s * 0.7, cy + s * 0.3);
        ctx.lineTo(cx + s * 0.5, cy + s);
        ctx.lineTo(cx + s * 0.2, cy + s * 0.6);
        ctx.lineTo(cx, cy + s);
        ctx.lineTo(cx - s * 0.2, cy + s * 0.6);
        ctx.lineTo(cx - s * 0.5, cy + s);
        ctx.lineTo(cx - s * 0.7, cy + s * 0.3);
        ctx.quadraticCurveTo(cx - s, cy - s * 0.3, cx, cy - s);
        ctx.stroke();
        // Eyes
        ctx.fillRect(cx - s * 0.25 - 1.5, cy - s * 0.1, 3, 3);
        ctx.fillRect(cx + s * 0.25 - 1.5, cy - s * 0.1, 3, 3);
        ctx.globalAlpha = 1;
        break;
      }
    }
    clearNeon(ctx);
  }
}

function drawEnemyBullets(ctx: CanvasRenderingContext2D, state: GameState) {
  neon(ctx, ENEMY_BULLET.COLOR, ENEMY_BULLET.GLOW);
  for (const eb of state.enemyBullets) {
    if (!eb.active) continue;
    ctx.fillRect(eb.x - ENEMY_BULLET.WIDTH / 2, eb.y - ENEMY_BULLET.HEIGHT / 2, ENEMY_BULLET.WIDTH, ENEMY_BULLET.HEIGHT);
    // Glow trail
    ctx.globalAlpha = 0.3;
    ctx.fillRect(eb.x - ENEMY_BULLET.WIDTH / 2, eb.y - ENEMY_BULLET.HEIGHT, ENEMY_BULLET.WIDTH, ENEMY_BULLET.HEIGHT * 0.5);
    ctx.globalAlpha = 1;
  }
  clearNeon(ctx);
}

function drawPills(ctx: CanvasRenderingContext2D, state: GameState) {
  for (const pill of state.pills) {
    if (!pill.active) continue;
    const cx = pill.x, cy = pill.y;
    const r = PILL.WIDTH / 2;
    const bob = Math.sin(state.time * 6 + pill.x) * 2;
    const y = cy + bob;

    switch (pill.pillType) {
      case 'gold':
        neon(ctx, PILL.GOLD_COLOR, PILL.GOLD_GLOW);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, y - r * 0.5); ctx.lineTo(cx, y + r * 0.5);
        ctx.moveTo(cx - r * 0.5, y); ctx.lineTo(cx + r * 0.5, y);
        ctx.stroke();
        break;
      case 'blue':
        neon(ctx, PILL.BLUE_COLOR, PILL.BLUE_GLOW);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.5, y); ctx.lineTo(cx + r * 0.5, y);
        ctx.stroke();
        break;
      case 'lightning':
        neon(ctx, PILL.LIGHTNING_COLOR, PILL.LIGHTNING_GLOW);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + 2, y - r * 0.6);
        ctx.lineTo(cx - 2, y);
        ctx.lineTo(cx + 2, y);
        ctx.lineTo(cx - 2, y + r * 0.6);
        ctx.stroke();
        break;
    }
    clearNeon(ctx);
  }
}

function drawWalls(ctx: CanvasRenderingContext2D, walls: ActiveWall[], canvasH: number, w: number) {
  neon(ctx, OBSTACLE.COLOR, OBSTACLE.GLOW);
  ctx.lineWidth = OBSTACLE.THICKNESS;
  for (const wall of walls) {
    if (!wall.active) continue;
    const wy = wall.y;
    if (wy < -50 || wy > canvasH + 50) continue;
    if (wall.gapLeft > 0) {
      ctx.fillStyle = 'rgba(60, 20, 120, 0.15)';
      ctx.fillRect(0, wy - 20, wall.gapLeft, 40);
      neon(ctx, OBSTACLE.COLOR, OBSTACLE.GLOW);
      ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(wall.gapLeft, wy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wall.gapLeft, wy - 15); ctx.lineTo(wall.gapLeft, wy + 15); ctx.stroke();
    }
    if (wall.gapRight < w) {
      ctx.fillStyle = 'rgba(60, 20, 120, 0.15)';
      ctx.fillRect(wall.gapRight, wy - 20, w - wall.gapRight, 40);
      neon(ctx, OBSTACLE.COLOR, OBSTACLE.GLOW);
      ctx.beginPath(); ctx.moveTo(wall.gapRight, wy); ctx.lineTo(w, wy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wall.gapRight, wy - 15); ctx.lineTo(wall.gapRight, wy + 15); ctx.stroke();
    }
  }
  clearNeon(ctx);
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    neon(ctx, p.color, EXPLOSION.SPEED * alpha * 0.05);
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  clearNeon(ctx);
}

// -----------------------------------------------------------
// HUD
// -----------------------------------------------------------

function drawHUD(ctx: CanvasRenderingContext2D, state: GameState, w: number, h: number) {
  const level = Math.min(state.player.powerLevel, SHIP_LEVELS.length - 1);
  const s = SHIP_LEVELS[level];

  neon(ctx, COLORS.HUD_TEXT, COLORS.HUD_GLOW);
  ctx.font = '600 14px "Geist Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${String(state.player.score).padStart(8, '0')}`, 12, 28);

  // Ship name + level
  ctx.font = '400 10px "Geist Mono", monospace';
  neon(ctx, s.color, 4);
  ctx.fillText(`LV${state.player.powerLevel} ${s.name}`, 12, 44);

  neon(ctx, COLORS.HUD_TEXT, COLORS.HUD_GLOW);
  ctx.textAlign = 'right';
  for (let i = 0; i < state.player.lives; i++) {
    const lx = w - 16 - i * 22;
    const ly = 22;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 6);
    ctx.lineTo(lx + 6, ly + 6);
    ctx.lineTo(lx, ly + 3);
    ctx.lineTo(lx - 6, ly + 6);
    ctx.closePath();
    ctx.stroke();
  }

  // Power bar
  if (state.player.powerLevel > 0) {
    const barX = w - 76;
    const barY = 36;
    const barW = 60;
    const barH = 5;
    ctx.globalAlpha = 0.3;
    neon(ctx, '#333', 0);
    ctx.fillRect(barX, barY, barW, barH);
    ctx.globalAlpha = 1;
    const fill = state.player.powerLevel / PLAYER.MAX_LEVEL;
    neon(ctx, s.color, 4);
    ctx.fillRect(barX, barY, barW * fill, barH);
  }

  // Energy bar at bottom
  const eBarW = w * 0.6;
  const eBarH = 6;
  const eBarX = (w - eBarW) / 2;
  const eBarY = h - 28;
  const energy = state.player.energy;

  // Background
  ctx.globalAlpha = 0.2;
  neon(ctx, '#333', 0);
  ctx.fillRect(eBarX, eBarY, eBarW, eBarH);
  ctx.globalAlpha = 1;

  // Fill — color shifts from cyan to red when low
  const eColor = energy > 0.4 ? '#00f0ff' : energy > 0.15 ? '#ffaa00' : '#ff2200';
  const eGlow = energy < 0.15 ? 8 + 4 * Math.sin(state.time * 10) : 4;
  neon(ctx, eColor, eGlow);
  ctx.fillRect(eBarX, eBarY, eBarW * energy, eBarH);

  // Border
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1;
  ctx.strokeRect(eBarX, eBarY, eBarW, eBarH);
  ctx.globalAlpha = 1;

  // Label
  neon(ctx, eColor, 3);
  ctx.font = '400 8px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ENERGY', w / 2, eBarY - 4);

  clearNeon(ctx);
}

// -----------------------------------------------------------
// Menu / Game Over
// -----------------------------------------------------------

function drawMenu(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  const pulse = 0.7 + 0.3 * Math.sin(time * 2);
  neon(ctx, PLAYER.COLOR, 20 * pulse);
  ctx.font = '700 42px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VOIDRUN', w / 2, h * 0.35);

  neon(ctx, OBSTACLE.COLOR, 6);
  ctx.font = '400 12px "Geist Mono", monospace';
  ctx.fillText('NEON SPACE SHOOTER', w / 2, h * 0.35 + 30);

  neon(ctx, '#ffffff', 4);
  ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.font = '400 16px "Geist Mono", monospace';
  ctx.fillText('TAP OR PRESS SPACE', w / 2, h * 0.55);
  ctx.globalAlpha = 1;

  neon(ctx, COLORS.HUD_TEXT, 4);
  ctx.font = '400 11px "Geist Mono", monospace';
  ctx.fillText('SLIDE ◄ ► TO MOVE  •  TAP TO SHOOT', w / 2, h * 0.65);
  ctx.fillText('ARROW KEYS + SPACE ON KEYBOARD', w / 2, h * 0.65 + 18);

  clearNeon(ctx);
}

function drawGameOver(ctx: CanvasRenderingContext2D, state: GameState, w: number, h: number, time: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, w, h);

  neon(ctx, ENEMIES.tracker.color, 16);
  ctx.font = '700 36px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', w / 2, h * 0.35);

  neon(ctx, COLORS.HUD_TEXT, 8);
  ctx.font = '600 18px "Geist Mono", monospace';
  ctx.fillText(`SCORE ${state.player.score}`, w / 2, h * 0.45);

  neon(ctx, '#ffffff', 4);
  ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.font = '400 14px "Geist Mono", monospace';
  ctx.fillText('TAP OR PRESS SPACE', w / 2, h * 0.58);
  ctx.globalAlpha = 1;

  clearNeon(ctx);
}

function drawVictory(ctx: CanvasRenderingContext2D, state: GameState, w: number, h: number, time: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, w, h);

  const pulse = 0.7 + 0.3 * Math.sin(time * 2);
  neon(ctx, '#ffcc00', 24 * pulse);
  ctx.font = '700 32px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VICTORY', w / 2, h * 0.3);

  neon(ctx, BOSS.COLOR, 10);
  ctx.font = '400 14px "Geist Mono", monospace';
  ctx.fillText('BOSS DESTROYED', w / 2, h * 0.3 + 28);

  neon(ctx, COLORS.HUD_TEXT, 8);
  ctx.font = '600 18px "Geist Mono", monospace';
  ctx.fillText(`SCORE ${state.player.score}`, w / 2, h * 0.45);

  neon(ctx, '#ffffff', 4);
  ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.font = '400 14px "Geist Mono", monospace';
  ctx.fillText('TAP OR PRESS SPACE', w / 2, h * 0.58);
  ctx.globalAlpha = 1;
  clearNeon(ctx);
}

function drawBoss(ctx: CanvasRenderingContext2D, state: GameState) {
  const boss = state.boss;
  if (!boss || !boss.active) return;

  const cx = boss.x;
  const cy = boss.y;
  const hw = BOSS.WIDTH / 2;
  const hh = BOSS.HEIGHT / 2;
  const time = state.time;

  // Flash white when hit
  const color = boss.hitFlash > 0 ? '#ffffff' : BOSS.COLOR;
  const glow = boss.hitFlash > 0 ? 30 : BOSS.GLOW;

  neon(ctx, color, glow);
  ctx.lineWidth = 3;

  // Main hull — massive angular shape
  ctx.beginPath();
  // Top center
  ctx.moveTo(cx, cy - hh);
  // Right top
  ctx.lineTo(cx + hw * 0.3, cy - hh * 0.8);
  ctx.lineTo(cx + hw * 0.7, cy - hh * 0.5);
  // Right wing
  ctx.lineTo(cx + hw, cy - hh * 0.1);
  ctx.lineTo(cx + hw * 0.95, cy + hh * 0.3);
  ctx.lineTo(cx + hw * 0.7, cy + hh * 0.6);
  // Right bottom
  ctx.lineTo(cx + hw * 0.4, cy + hh * 0.5);
  ctx.lineTo(cx + hw * 0.3, cy + hh);
  // Center bottom
  ctx.lineTo(cx, cy + hh * 0.7);
  // Left bottom
  ctx.lineTo(cx - hw * 0.3, cy + hh);
  ctx.lineTo(cx - hw * 0.4, cy + hh * 0.5);
  ctx.lineTo(cx - hw * 0.7, cy + hh * 0.6);
  ctx.lineTo(cx - hw * 0.95, cy + hh * 0.3);
  ctx.lineTo(cx - hw, cy - hh * 0.1);
  ctx.lineTo(cx - hw * 0.7, cy - hh * 0.5);
  ctx.lineTo(cx - hw * 0.3, cy - hh * 0.8);
  ctx.closePath();
  ctx.stroke();

  // Inner details — reactor core
  ctx.lineWidth = 2;
  const corePulse = 0.5 + 0.5 * Math.sin(time * 4);
  neon(ctx, color, glow * corePulse);
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.stroke();

  // Cannon barrels (3 on bottom)
  neon(ctx, color, glow);
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) {
    const bx = cx + i * hw * 0.35;
    ctx.beginPath();
    ctx.moveTo(bx, cy + hh * 0.5);
    ctx.lineTo(bx, cy + hh + 8);
    ctx.stroke();
    // Barrel glow
    neon(ctx, '#ff3333', 6 * corePulse);
    ctx.beginPath();
    ctx.arc(bx, cy + hh + 8, 3, 0, Math.PI * 2);
    ctx.fill();
    neon(ctx, color, glow);
  }

  // Wing cannons
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + hw * 0.85, cy);
  ctx.lineTo(cx + hw + 10, cy - 5);
  ctx.lineTo(cx + hw + 10, cy + 5);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.85, cy);
  ctx.lineTo(cx - hw - 10, cy - 5);
  ctx.lineTo(cx - hw - 10, cy + 5);
  ctx.closePath();
  ctx.stroke();

  // Armor panels
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx + hw * 0.3, cy - hh * 0.5);
  ctx.lineTo(cx + hw * 0.6, cy);
  ctx.lineTo(cx + hw * 0.3, cy + hh * 0.3);
  ctx.moveTo(cx - hw * 0.3, cy - hh * 0.5);
  ctx.lineTo(cx - hw * 0.6, cy);
  ctx.lineTo(cx - hw * 0.3, cy + hh * 0.3);
  ctx.stroke();

  // Shield shimmer
  ctx.globalAlpha = 0.15 + 0.1 * Math.sin(time * 3);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy, hw * 1.05, hh * 1.05, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  clearNeon(ctx);

  // HP bar
  const barW = BOSS.WIDTH * 0.8;
  const barH = 4;
  const barX = cx - barW / 2;
  const barY = cy - hh - 14;
  const hpRatio = boss.hp / boss.maxHp;

  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(barX, barY, barW, barH);

  const hpColor = hpRatio > 0.5 ? BOSS.COLOR : hpRatio > 0.25 ? '#ff8800' : '#ff2200';
  neon(ctx, hpColor, 4);
  ctx.fillRect(barX, barY, barW * hpRatio, barH);
  clearNeon(ctx);

  // Boss name
  neon(ctx, BOSS.COLOR, 6);
  ctx.font = '600 10px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VOIDMOTHER', cx, barY - 4);
  clearNeon(ctx);
}

// -----------------------------------------------------------
// Main render
// -----------------------------------------------------------

export function render(ctx: CanvasRenderingContext2D, state: GameState, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const section = state.currentMap.sections[state.sectionIndex];
  const bg = section?.background ?? 'void';

  drawBackground(ctx, bg, w, h, state.time);
  drawGrid(ctx, w, h, state.scrollY);
  drawStars(ctx, state.stars, w, h, state.scrollY);

  if (state.phase === 'menu') {
    drawMenu(ctx, w, h, state.time);
    return;
  }

  drawWalls(ctx, state.activeWalls, h, w);
  drawPills(ctx, state);
  drawEnemyBullets(ctx, state);
  drawBullets(ctx, state);
  drawEnemies(ctx, state);
  drawBoss(ctx, state);
  drawPlayer(ctx, state);
  drawParticles(ctx, state.particles);
  drawHUD(ctx, state, w, h);

  if (state.phase === 'gameover') {
    drawGameOver(ctx, state, w, h, state.time);
  } else if (state.phase === 'victory') {
    drawVictory(ctx, state, w, h, state.time);
  }
}
