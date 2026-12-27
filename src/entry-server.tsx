import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { siteConfig } from './config/site';

export { allRoutes, headTags } from './seo';
export const siteUrl = siteConfig.siteUrl;
export const render = (route: string) => renderToString(<StrictMode><App initial={route} /></StrictMode>);
