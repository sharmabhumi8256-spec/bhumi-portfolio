import saved from '../../content/settings.json' with { type: 'json' };
import { webAddress } from '../utils/text.ts';

/**
 * Your details live in content/settings.json. Edit them with the form described in UPDATE-MY-WEBSITE.md.
 * Anything left empty there hides the button or link that needs it.
 */
declare const __SITE_URL__: string | undefined;
const s = saved as unknown as Record<string, string | null | undefined>;
const text = (k: string) => String(s[k] ?? '').trim();

export const siteConfig = {
  name: 'Bhumi Sharma',
  title: text('jobTitle'),
  location: text('location'),
  greeting: text('greeting'),
  headline: text('headline'),
  support: text('support'),
  skills: text('skills'),

  whatsappNumber: text('whatsapp'),
  email: text('email'),
  githubUrl: webAddress(s.github),
  linkedinUrl: webAddress(s.linkedin),
  instagramUrl: webAddress(s.instagram),
  /** Shown beside the contact heading, for example "Taking on new projects". */
  availability: text('availability'),

  /** Your own domain if you have one; otherwise the address GitHub or Vercel gives you, filled in while building. */
  siteUrl: (webAddress(s.website) || (typeof __SITE_URL__ === 'string' ? __SITE_URL__ : '')).replace(/\/$/, ''),

  /** Your photo, stored in public/images. */
  portrait: {
    /** With the background removed (transparent WebP or PNG). */
    cutout: 'images/bhumi-sharma-cutout.webp',
    original: 'images/bhumi-sharma.webp',
    alt: 'Bhumi Sharma, web designer and developer in Vadodara',
  },
};

export const seo = {
  title: text('googleTitle') || 'Bhumi Sharma | Web Designer',
  description: text('googleDescription'),
  ogImage: 'images/og.jpg',
  /** Google Search Console: the content value of the verification tag. */
  googleSiteVerification: text('searchConsole'),
  /** Google Analytics 4 Measurement ID, "G-…". Empty means no tracking. */
  googleAnalyticsId: text('analytics'),
};

/** Opening messages for WhatsApp. Edit the wording here only. */
export const whatsappMessages = {
  general: 'Hi Bhumi! I visited your portfolio and have a quick question.',
  project: (title: string) => `Hi Bhumi! I was looking at "${title}" on your portfolio and would like to discuss something similar.`,
  service: (service: string) => `Hi Bhumi! I visited your portfolio and would like to know more about ${service} for my business.`,
};

export const navigation = [
  { label: 'Work', route: 'work' },
  { label: 'Services', route: 'services' },
  { label: 'About', route: 'about' },
  { label: 'Process', route: 'process' },
  { label: 'Contact', route: 'contact' },
];

/** Browser title and Google description for each page. Project pages write their own from src/data/projects.ts. */
export const pages = [
  { route: '', title: seo.title, description: seo.description },
  { route: 'work', title: 'Website design work and projects | Bhumi Sharma', description: 'Websites designed and built by Bhumi Sharma, web designer and developer in Vadodara: a creative agency, a skills institute, schools, showrooms, a clinic and a steel supplier.' },
  { route: 'services', title: 'Website design, WordPress, SEO and Google Business Profile services | Bhumi Sharma', description: 'Website design and development, WordPress and Elementor, WooCommerce stores, SEO setup, Google Business Profile and social media management for businesses in Gujarat and across India.' },
  { route: 'about', title: 'About Bhumi Sharma, web designer in Vadodara', description: 'Bhumi Sharma is a web designer and developer in Vadodara, Gujarat, working with businesses across India.' },
  { route: 'process', title: 'How your website gets built, step by step | Bhumi Sharma', description: 'Six clear stages from first conversation to launch: discover, plan, design, build, test, and launch and improve.' },
  { route: 'contact', title: 'Start a website project | Bhumi Sharma', description: 'Tell Bhumi about your website project on WhatsApp. Based in Vadodara, working with businesses across India.' },
];
