import type Lenis from 'lenis';

/** Eased wheel scrolling for a mouse or trackpad. Touch screens keep their own, which is already smooth. */
let lenis: Lenis | undefined;

export async function startSmoothScroll() {
  if (lenis || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { default: L } = await import('lenis');
  if (lenis) return;
  lenis = new L({ lerp: 0.11, autoRaf: true, prevent: () => document.documentElement.classList.contains('menu-open') });
}

/** Go to a height at once, or glide there. */
export function jump(y: number) {
  lenis?.stop(); // drop any glide still running on the page being left
  lenis?.resize();
  lenis?.start();
  scrollTo({ top: y, behavior: 'instant' });
}
export const glide = (y: number) => (lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }));
