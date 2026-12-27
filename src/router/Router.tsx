import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { glide, jump } from '../utils/smooth';
import { currentRoute, href } from './routes';

const Ctx = createContext<{ route: string; go: (to: string) => void }>({ route: '', go: () => {} });
export const useRoute = () => useContext(Ctx).route;

const scrolls = new Map<string, number>();
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Swaps the page, using the browser's own View Transitions where they exist. */
function swap(update: () => void, y: number) {
  const run = () => { flushSync(update); jump(y); };
  if (!document.startViewTransition || calm()) return run();
  const root = document.documentElement;
  root.classList.add('changing');
  const t = document.startViewTransition(run);
  t.ready.catch(() => {});
  t.finished.finally(() => root.classList.remove('changing'));
}

export function Router({ initial, children }: { initial?: string; children: ReactNode }) {
  const [route, setRoute] = useState(() => initial ?? currentRoute());

  useEffect(() => {
    history.scrollRestoration = 'manual';
    let last = currentRoute();
    const remember = () => scrolls.set(last, scrollY);
    const back = () => {
      const to = currentRoute();
      if (to === last) return;
      last = to;
      swap(() => setRoute(to), scrolls.get(to) ?? 0);
    };
    const sync = () => { last = currentRoute(); };
    addEventListener('scrollend', remember);
    addEventListener('popstate', back);
    addEventListener('hashchange', back);
    addEventListener('routed', sync);
    return () => { removeEventListener('scrollend', remember); removeEventListener('popstate', back); removeEventListener('hashchange', back); removeEventListener('routed', sync); };
  }, []);

  const go = useCallback((to: string) => {
    scrolls.set(currentRoute(), scrollY);
    history.pushState(null, '', href(to));
    dispatchEvent(new Event('routed'));
    swap(() => setRoute(to), 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, []);
  return <Ctx value={useMemo(() => ({ route, go }), [route, go])}>{children}</Ctx>;
}

/** An ordinary link that changes page without a full reload. New-tab clicks still work as usual. */
export function Link({ to, onClick, ...rest }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) {
  const { route, go } = useContext(Ctx);
  return (
    <a {...rest} href={href(to)} onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (to === route) glide(0);
      else go(to);
    }} />
  );
}
