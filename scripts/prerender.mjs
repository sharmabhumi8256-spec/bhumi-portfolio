// Writes one finished HTML file per page, plus the sitemap and robots.txt.
// With --shell (preview build) it writes only the head of the home page.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { render, headTags, allRoutes, siteUrl } = await import(pathToFileURL(resolve('.ssr/entry-server.js')).href);
const template = readFileSync('dist/index.html', 'utf8');
if (!template.includes('<!--app-->') || !template.includes('<!--head-->')) throw new Error('index.html has lost its markers');
const page = (route, body) => template.replace('<!--head-->', () => headTags(route)).replace('<!--app-->', () => body);

if (process.argv.includes('--shell')) writeFileSync('dist/index.html', page('', ''));
else {
  for (const route of allRoutes) {
    mkdirSync(`dist/${route}`, { recursive: true });
    writeFileSync(`dist/${route ? `${route}/` : ''}index.html`, page(route, render(route)));
  }
  writeFileSync('dist/404.html', page('404', render('404')));
  const site = siteUrl.replace(/\/$/, '');
  writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
  if (site) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allRoutes.map((r) => `  <url><loc>${site}/${r}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Prerendered ${allRoutes.length} pages`);
}
rmSync('.ssr', { recursive: true, force: true });
