import { useEffect, useId, useRef, useState } from 'react';
import './Glass.css';

/** Only Chromium browsers can bend what is behind an element. Others get frosted glass from the stylesheet. */
const canBend = () => / (Chrome|Edg)\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)') && !matchMedia('(prefers-reduced-transparency: reduce)').matches;

/**
 * Draws a map of how a rounded piece of glass bends light: nothing in the middle, more towards the rim.
 * Red is the sideways push and green the up and down push, which is what feDisplacementMap reads.
 */
function lens(w: number, h: number, radius: number, rim: number) {
  const k = 0.5, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!, img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = (x + 0.5) / k - w / 2, py = (y + 0.5) / k - h / 2;
    const qx = Math.abs(px) - w / 2 + radius, qy = Math.abs(py) - h / 2 + radius;
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
    const inside = radius - len - Math.min(Math.max(qx, qy), 0);
    const nx = len ? (ox / len) * Math.sign(px) : qx > qy ? Math.sign(px) : 0;
    const ny = len ? (oy / len) * Math.sign(py) : qx > qy ? 0 : Math.sign(py);
    const t = Math.min(1, Math.max(0, 1 - inside / rim)), push = t * t * t;
    const i = (y * W + x) * 4;
    img.data[i] = 128 - nx * push * 127; img.data[i + 1] = 128 - ny * push * 127; img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

/** A sheet of liquid glass. Place it first inside a positioned element: it fills that element and takes its corner radius. */
export function Glass({ blur = 5, bend = 70, rim = 26 }: { blur?: number; bend?: number; rim?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const id = `glass${useId().replace(/[^a-z0-9]/gi, '')}`;
  const [map, setMap] = useState<{ w: number; h: number; src: string }>();
  useEffect(() => {
    if (!canBend()) return;
    const el = ref.current!;
    let wait = 0;
    const measure = () => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (w && h) setMap({ w, h, src: lens(w, h, Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2), Math.min(rim, h / 2)) });
    };
    const ro = new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(measure, 80); });
    ro.observe(el);
    return () => { ro.disconnect(); clearTimeout(wait); };
  }, [rim]);
  return (
    <span className="glass" aria-hidden="true">
      <span ref={ref} className="glass__sheet" style={map && { backdropFilter: `url(#${id}) saturate(1.35)` }} />
      {map && (
        <svg width="0" height="0">
          <filter id={id} filterUnits="userSpaceOnUse" x="0" y="0" width={map.w} height={map.h} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
            <feImage href={map.src} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="soft" in2="map" scale={bend} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
    </span>
  );
}
