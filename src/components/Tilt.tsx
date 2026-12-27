import { useRef, type ReactNode } from 'react';
import { canFollow } from '../hooks/useFollow';

/** Leans its content towards the cursor. */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={`tilt ${className ?? ''}`}
      onPointerMove={(e) => {
        if (!canFollow()) return;
        const b = e.currentTarget.getBoundingClientRect();
        ref.current!.style.setProperty('--tx', (((e.clientX - b.left) / b.width) * 2 - 1).toFixed(3));
        ref.current!.style.setProperty('--ty', (((e.clientY - b.top) / b.height) * 2 - 1).toFixed(3));
      }}
      onPointerLeave={() => { ref.current!.style.setProperty('--tx', '0'); ref.current!.style.setProperty('--ty', '0'); }}>
      {children}
    </div>
  );
}
