import { useCallback, useState } from 'react';
import { VH, VW } from './engine';
import { svgPoint, type Pt } from './net';

/**
 * Draggable device positions. Pointer drag works on mouse and touch, and a
 * focused device moves with the arrow keys so dragging is not mouse-only.
 */
export function useDrag<K extends string>(initial: Record<K, Pt>) {
  const [pos, setPos] = useState(initial);
  const clamp = (p: Pt) => ({ x: Math.min(VW - 40, Math.max(40, p.x)), y: Math.min(VH - 70, Math.max(40, p.y)) });

  const start = useCallback(
    (id: K) => (e: React.PointerEvent) => {
      const svg = (e.currentTarget as SVGElement).ownerSVGElement;
      if (!svg) return;
      e.preventDefault();
      const move = (ev: PointerEvent) => setPos((p) => ({ ...p, [id]: clamp(svgPoint(ev, svg)) }));
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    },
    [],
  );

  const key = useCallback(
    (id: K) => (e: React.KeyboardEvent) => {
      const d = e.shiftKey ? 30 : 10;
      const delta: Record<string, Pt> = { ArrowLeft: { x: -d, y: 0 }, ArrowRight: { x: d, y: 0 }, ArrowUp: { x: 0, y: -d }, ArrowDown: { x: 0, y: d } };
      const m = delta[e.key];
      if (!m) return;
      e.preventDefault();
      e.stopPropagation();
      setPos((p) => ({ ...p, [id]: clamp({ x: p[id].x + m.x, y: p[id].y + m.y }) }));
    },
    [],
  );

  return { pos, start, key, reset: () => setPos(initial) };
}
