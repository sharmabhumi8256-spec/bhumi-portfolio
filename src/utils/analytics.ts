import { seo } from '../config/site';

/** Google Analytics 4. Does nothing until seo.googleAnalyticsId is filled in. */
export function startAnalytics() {
  const id = seo.googleAnalyticsId;
  if (!import.meta.env.PROD || !/^G-[A-Z0-9]+$/.test(id)) return;
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  function gtag(..._args: unknown[]) {
    // gtag.js reads the live `arguments` object, not an array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  }
  gtag('js', new Date());
  gtag('config', id);
  addEventListener('load', () => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(s);
  });
}
