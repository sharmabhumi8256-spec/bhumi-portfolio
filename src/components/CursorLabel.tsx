import { useEffect, useRef, useState } from 'react';
import { useFollow } from '../hooks/useFollow';
import './CursorLabel.css';
import { Glass } from './Glass';

/** A small label that trails the pointer over anything marked data-cursor="…". The normal cursor stays visible. */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const [on, setOn] = useState(false);
  useEffect(() => {
    const over = (e: Event) => {
      const t = (e.target as Element).closest?.('[data-cursor]')?.getAttribute('data-cursor');
      if (t) setText(t);
      setOn(!!t);
    };
    const off = () => setOn(false);
    addEventListener('pointerover', over);
    addEventListener('routed', off);
    return () => { removeEventListener('pointerover', over); removeEventListener('routed', off); };
  }, []);
  useFollow((x, y) => { if (ref.current) ref.current.style.translate = `${x + 18}px ${y + 18}px`; }, 0.22);
  return <div ref={ref} className="cursor-label" data-on={on} aria-hidden="true"><Glass blur={1.5} bend={46} rim={24} />{text}</div>;
}
