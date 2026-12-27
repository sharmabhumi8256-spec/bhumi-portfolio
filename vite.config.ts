import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Lets `npm run preview` open /about the way the live host does. */
const cleanUrls: Plugin = {
  name: 'clean-urls',
  configurePreviewServer: (server) => {
    server.middlewares.use((req, _res, next) => {
      const path = (req.url ?? '/').split('?')[0].replace(/\/$/, '');
      if (path && existsSync(`dist${path}/index.html`)) req.url = `${path}/index.html`;
      next();
    });
  },
};

export default defineConfig(({ mode }) => ({
  // For a site in a sub-folder (GitHub Pages), build with BASE_PATH=/bhumi-portfolio/
  base: mode === 'preview' ? './' : (process.env.BASE_PATH ?? '/'),
  // GitHub and Vercel say which address the site is being built for.
  define: { __SITE_URL__: JSON.stringify(process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')) },
  plugins: [react(), cleanUrls],
  build: { target: 'es2022' },
}));
