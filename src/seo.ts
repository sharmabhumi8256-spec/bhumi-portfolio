import { isPreview } from './config/mode';
import { pages, seo, siteConfig } from './config/site';
import { projects, visibleProjects } from './data/projects';

const live = visibleProjects(projects, isPreview);
export const allRoutes = [...pages.map((p) => p.route), ...live.map((p) => `work/${p.id}`)];

export function pageMeta(route: string) {
  const page = pages.find((p) => p.route === route);
  if (page) return page;
  const p = live.find((x) => `work/${x.id}` === route);
  if (p) return { route, title: `${p.title}: ${p.category} | Bhumi Sharma`, description: p.description };
  return { route, title: 'Page not found | Bhumi Sharma', description: seo.description };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The <head> tags for one page, written into its HTML file at build time. */
export function headTags(route: string): string {
  const { title, description } = pageMeta(route);
  const site = siteConfig.siteUrl.replace(/\/$/, '');
  const meta = (k: string, v: string, attr = 'property') => `<meta ${attr}="${k}" content="${esc(v)}">`;
  const sameAs = [siteConfig.linkedinUrl, siteConfig.instagramUrl, siteConfig.githubUrl].filter(Boolean);
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', name: siteConfig.name, jobTitle: siteConfig.title,
    address: { '@type': 'PostalAddress', addressLocality: 'Vadodara', addressRegion: 'Gujarat', addressCountry: 'IN' },
    knowsAbout: ['Website design', 'Website UI/UX', 'WordPress', 'Elementor', 'WooCommerce', 'Search engine optimisation', 'Google Business Profile management'],
    ...(site && { url: `${site}/`, image: `${site}/${siteConfig.portrait.original}` }),
    ...(sameAs.length && { sameAs }),
  };
  return [
    `<title>${esc(title)}</title>`,
    meta('description', description, 'name'),
    meta('og:type', 'website'), meta('og:locale', 'en_IN'), meta('og:title', title), meta('og:description', description),
    ...(site ? [meta('og:url', `${site}/${route}`), meta('og:image', `${site}/${seo.ogImage}`), `<link rel="canonical" href="${site}/${route}">`] : []),
    meta('og:image:width', '1200'), meta('og:image:height', '630'), meta('twitter:card', 'summary_large_image', 'name'),
    ...(seo.googleSiteVerification ? [meta('google-site-verification', seo.googleSiteVerification, 'name')] : []),
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}
