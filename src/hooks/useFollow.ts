import { useEffect, useRef } from 'react';

/** True for a mouse or trackpad on a device that has not asked for less motion. */
export const canFollow = () => matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Calls `draw` with a smoothed pointer position while the pointer moves, then goes to sleep.
 * One small loop per effect, and nothing runs while the mouse is still.
 */
export function useFollow(draw: (x: number, y: number, vx: number) => void, ease = 0.16) {
  const fn = useRef(draw);
  useEffect(() => { fn.current = draw; });
  useEffect(() => {
    if (!canFollow()) return;
    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, raf = 0, seen = false;
    const step = () => {
      const dx = tx - x, dy = ty - y;
      x += dx * ease; y += dy * ease;
      fn.current(x, y, dx);
      raf = Math.abs(dx) + Math.abs(dy) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      if (!seen) { x = tx; y = ty; seen = true; }
      if (!raf) raf = requestAnimationFrame(step);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [ease]);
}
