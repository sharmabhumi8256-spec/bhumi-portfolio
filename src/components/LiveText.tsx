import { useEffect, useRef } from 'react';
import { useFollow } from '../hooks/useFollow';
import './LiveText.css';

/**
 * Letters that grow thin near the cursor. Uses the typeface's own weight axis, not images or canvas.
 * Each letter keeps its measured width, so the text never re-flows.
 */
export function LiveText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const spots = useRef<{ el: HTMLElement; x: number; y: number; on: boolean }[]>([]);

  useEffect(() => {
    const root = ref.current!;
    const measure = () => {
      const letters = [...root.querySelectorAll<HTMLElement>('i')];
      letters.forEach((l) => { l.style.width = ''; l.style.fontWeight = ''; });
      const size = parseFloat(getComputedStyle(root).fontSize);
      const widths = letters.map((l) => l.getBoundingClientRect().width / size);
      letters.forEach((l, i) => { l.style.width = `${widths[i]}em`; });
      spots.current = letters.map((el) => { const b = el.getBoundingClientRect(); return { el, x: b.left + b.width / 2 + scrollX, y: b.top + b.height / 2 + scrollY, on: false }; });
    };
    let live = true;
    document.fonts.ready.then(() => live && measure());
    const ro = new ResizeObserver(() => document.fonts.ready.then(() => live && measure()));
    ro.observe(document.body);
    return () => { live = false; ro.disconnect(); };
  }, [text]);

  useFollow((x, y) => {
    const r = Math.max(150, innerWidth * 0.16);
    for (const s of spots.current) {
      const near = 1 - Math.hypot(s.x - scrollX - x, s.y - scrollY - y) / r;
      if (near > 0) { s.on = true; s.el.style.fontWeight = String(Math.round(650 - 450 * near ** 0.8)); }
      else if (s.on) { s.on = false; s.el.style.fontWeight = ''; }
    }
  });

  return (
    <>
      <span className="sr-only">{text.replace('\n', ' ')}</span>
      <span ref={ref} className="live" aria-hidden="true">
        {text.split('\n').map((line) => <span key={line} className="live__line">{line.split(' ').map((w, i) => <span key={i}><b>{[...w].map((c, k) => <i key={k}>{c}</i>)}</b> </span>)}</span>)}
      </span>
    </>
  );
}
