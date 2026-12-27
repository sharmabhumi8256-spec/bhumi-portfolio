// npm run check: lists what is still missing before you publish.
import { seo, siteConfig } from '../src/config/site.ts';
import { projects } from '../src/data/projects.ts';
import { normaliseNumber } from '../src/utils/whatsapp.ts';

const todo: string[] = [];
if (!siteConfig.whatsappNumber) todo.push('WhatsApp number is empty (content/settings.json)');
else if (!normaliseNumber(siteConfig.whatsappNumber)) todo.push('WhatsApp number does not look right: check the ten digits');
if (!siteConfig.email) todo.push('Email is empty (content/settings.json)');
if (!siteConfig.siteUrl) todo.push('No own domain set: GitHub or Vercel fills in its address while building');
if (!projects.some((p) => p.published && !p.sample)) todo.push('No real projects yet (content/projects.json)');
if (!seo.googleAnalyticsId) todo.push('Google Analytics is off (optional)');
console.log(todo.length ? `Still to do:\n- ${todo.join('\n- ')}` : 'Everything is filled in.');
