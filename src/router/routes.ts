/** Route names are plain paths without slashes at either end: '', 'work', 'work/my-project'. */
const hashMode = import.meta.env.VITE_HASH_ROUTES === 'true';
const base = import.meta.env.BASE_URL;

/** Address for a route. The preview build uses #names because it runs inside a frame. */
export const href = (route: string) => (hashMode ? `#${route.replace('/', '--') || 'top'}` : base + route);

export function currentRoute(): string {
  if (hashMode) {
    const h = location.hash.slice(1);
    return h === 'top' ? '' : h.replace('--', '/');
  }
  return location.pathname.replace(base, '').replace(/^\/|\/$|index\.html$/g, '');
}
