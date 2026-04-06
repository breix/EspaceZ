// ============================================================
// VOIDRUN — React hook for game loop + controls
// ============================================================

'use client';

import { useRef, useEffect, useCallback } from 'react';
import { createInitialState, resetGame, update } from './engine';
import { render } from './renderer';
import { GAME } from './config';
import type { GameState, TouchState } from './types';

export function useGame(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const stateRef = useRef<GameState | null>(null);
  const touchRef = useRef<TouchState>({
    touching: false,
    startX: 0,
    currentX: 0,
    isTap: false,
    tapTimer: 0,
    moved: false,
  });
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const getCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return { w: GAME.WIDTH, h: 700 };
    const rect = canvas.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }, [canvasRef]);

  // -- Handle taps for menu / game over transitions --
  const handleTap = useCallback(() => {
    const state = stateRef.current;
    if (!state) return;
    const { w, h } = getCanvasSize();
    if (state.phase === 'menu' || state.phase === 'gameover' || state.phase === 'victory') {
      resetGame(state, w, h);
    }
  }, [getCanvasSize]);

  // -- Touch / pointer handlers --
  const onPointerDown = useCallback((e: PointerEvent) => {
    e.preventDefault();
    const touch = touchRef.current;
    const state = stateRef.current;

    if (state && (state.phase === 'menu' || state.phase === 'gameover' || state.phase === 'victory')) {
      handleTap();
      return;
    }

    touch.touching = true;
    touch.startX = e.clientX;
    touch.currentX = e.clientX;
    touch.isTap = true;
    touch.tapTimer = 0;
    touch.moved = false;
  }, [handleTap]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    e.preventDefault();
    const touch = touchRef.current;
    if (!touch.touching) return;
    touch.currentX = e.clientX;
    const dx = Math.abs(touch.currentX - touch.startX);
    if (dx > 5) {
      touch.moved = true;
      touch.isTap = false;
    }
  }, []);

  const onPointerUp = useCallback((e: PointerEvent) => {
    e.preventDefault();
    const touch = touchRef.current;
    if (touch.touching && !touch.moved && touch.tapTimer < 0.15) {
      touch.isTap = true;
    }
    touch.touching = false;
    touch.moved = false;
  }, []);

  // -- Keyboard fallback (for desktop testing) --
  const keysRef = useRef<Set<string>>(new Set());

  const onKeyDown = useCallback((e: KeyboardEvent) => {
    keysRef.current.add(e.key);
    const state = stateRef.current;
    if (!state) return;
    if (state.phase === 'menu' || state.phase === 'gameover') {
      if (e.key === ' ' || e.key === 'Enter') handleTap();
    }
  }, [handleTap]);

  const onKeyUp = useCallback((e: KeyboardEvent) => {
    keysRef.current.delete(e.key);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Size canvas to fill viewport
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      if (stateRef.current) {
        stateRef.current.canvasHeight = rect.height;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    // Init state
    const rect = canvas.getBoundingClientRect();
    stateRef.current = createInitialState(rect.width, rect.height);

    // Game loop
    const loop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05); // cap at 50ms
      lastTimeRef.current = timestamp;

      const state = stateRef.current!;
      const w = rect.width;
      const h = rect.height;

      // Keyboard input → emulate touch
      const keys = keysRef.current;
      if (state.phase === 'playing') {
        if (keys.has('ArrowLeft') || keys.has('a')) {
          state.player.x -= 280 * dt;
        }
        if (keys.has('ArrowRight') || keys.has('d')) {
          state.player.x += 280 * dt;
        }
        if (keys.has(' ')) {
          touchRef.current.isTap = true;
        }
      }

      update(state, dt, touchRef.current, w, h);
      render(ctx, state, w, h);

      // Reset tap after processing
      if (!touchRef.current.touching) {
        touchRef.current.isTap = false;
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    // Attach pointer events
    canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onPointerMove, { passive: false });
    canvas.addEventListener('pointerup', onPointerUp, { passive: false });
    canvas.addEventListener('pointercancel', onPointerUp, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [canvasRef, onPointerDown, onPointerMove, onPointerUp, onKeyDown, onKeyUp, getCanvasSize]);
}
