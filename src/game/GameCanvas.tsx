'use client';

import { useRef } from 'react';
import { useGame } from './useGame';

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useGame(canvasRef);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full touch-none select-none"
      style={{ background: '#050510' }}
    />
  );
}
