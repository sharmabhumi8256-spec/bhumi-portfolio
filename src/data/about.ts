import saved from '../../content/about.json' with { type: 'json' };

interface About { heading?: string; intro?: string; lead?: string; body?: string[]; belief?: string; closing?: string[] }
const t = saved as unknown as About;

/** The words live in content/about.json. */
export const about = { heading: t.heading || 'About me', intro: t.intro ?? '', lead: t.lead ?? '', body: t.body ?? [], belief: t.belief ?? '', closing: t.closing ?? [] };
