import entries from '../../content/projects.json' with { type: 'json' };
import pictures from '../generated/pictures.json' with { type: 'json' };
import { slug, webAddress } from '../utils/text.ts';

/** Your projects live in content/projects.json. Edit them with the form described in UPDATE-MY-WEBSITE.md. */
export type Category =
  | 'Website Design & Development'
  | 'UI/UX & Website Experience'
  | 'E-commerce'
  | 'Google Business Profile Management'
  | 'Social Media Management'
  | 'SEO, Analytics & Search Console'
  | 'Other Digital Projects';

export interface ProjectImage {
  src: string;
  alt: string;
  /** The same picture at 640 px wide. Loads first on the home page. */
  small?: string;
  /** desktop and mobile are framed as devices; before/after sit side by side. */
  kind?: 'desktop' | 'mobile' | 'before' | 'after' | 'screenshot';
}

export interface Project {
  id: string;
  title: string;
  client?: string;
  /** 'client' = done for a client, 'own' = your own business. */
  ownership: 'client' | 'own';
  category: Category;
  thumbnail: ProjectImage;
  images?: ProjectImage[];
  /** One or two short sentences for the home page. */
  line: string;
  description: string;
  objective?: string;
  role?: string;
  tools?: string[];
  workCompleted?: string[];
  /** Only results you can prove. */
  verifiedResults?: string[];
  completed?: string;
  liveUrl?: string;
  socialUrl?: string;
  instagramUrl?: string;
  googleBusinessUrl?: string;
  caseStudyUrl?: string;
  featured?: boolean;
  /** The light this project gives off: a mid-tone taken from the website itself, as #rrggbb. */
  colour?: string;
  published: boolean;
  /** Samples appear only in development and preview builds, always with a "Sample" label. */
  sample?: boolean;
}

/** One project as the form saves it. Everything except the title and picture may be missing. */
export interface Entry {
  title?: string; show?: boolean; picture?: string | null; line?: string; description?: string; features?: string[] | null; website?: string;
  morePictures?: string[] | null; phonePicture?: string | null; category?: string; ownBusiness?: boolean; role?: string; tools?: string[] | null;
  results?: string[] | null; finished?: string; instagram?: string; googleProfile?: string; colour?: string; address?: string;
}
type Pictures = Record<string, { src: string; small?: string; colour?: string }>;

const filled = (l?: string[] | null) => (l ?? []).map((s) => s?.trim()).filter(Boolean);

/** Turns the form's entries into projects. An entry without a title or a usable picture is left out, so a half-finished one cannot break the site. */
export function readProjects(list: Entry[], pics: Pictures): Project[] {
  const used = new Set<string>();
  return list.flatMap((e, i) => {
    const title = e.title?.trim(), main = pics[e.picture ?? ''];
    if (!title || !main) return [];
    const base = slug(e.address || title) || `project-${i + 1}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    const phone = pics[e.phonePicture ?? ''];
    const line = e.line?.trim() || e.description?.trim() || 'A project by Bhumi Sharma.';
    return [{
      id, title, line, description: e.description?.trim() || line,
      ownership: e.ownBusiness ? 'own' : 'client',
      category: (e.category || 'Website Design & Development') as Category,
      thumbnail: { src: main.src, small: main.small, alt: e.category === 'Google Business Profile Management' ? `${title} on Google` : `${title} home page`, kind: 'desktop' },
      images: [
        ...filled(e.morePictures).flatMap((p, k): ProjectImage[] => (pics[p] ? [{ src: pics[p].src, alt: `${title} website, picture ${k + 2}`, kind: 'desktop' }] : [])),
        ...(phone ? [{ src: phone.src, alt: `${title} on a phone`, kind: 'mobile' as const }] : []),
      ],
      role: e.role?.trim(), tools: filled(e.tools), workCompleted: filled(e.features), verifiedResults: filled(e.results), completed: e.finished?.trim(),
      liveUrl: webAddress(e.website), instagramUrl: webAddress(e.instagram), googleBusinessUrl: webAddress(e.googleProfile),
      colour: /^#[0-9a-f]{6}$/i.test(e.colour?.trim() ?? '') ? e.colour!.trim() : main.colour,
      published: e.show !== false,
    }];
  });
}

export const projects: Project[] = readProjects((entries as unknown as { projects?: Entry[] }).projects ?? [], pictures as unknown as Pictures);

export const visibleProjects = (list: Project[], preview: boolean) =>
  list.filter((p) => p.published && (preview || !p.sample)).sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

const host = (url?: string) => {
  try { return url ? new URL(url).hostname.replace(/^www\./, '') : ''; } catch { return ''; }
};

/**
 * Finds the client website a visitor just came from, so the page can greet them.
 * Works from the browser's referrer, or from a link that ends in ?from=<project id>.
 */
export function findReferral(list: Project[], search: string, referrer: string): Project | undefined {
  const id = new URLSearchParams(search).get('from');
  const from = host(referrer);
  return list.find((p) => p.id === id) ?? (from ? list.find((p) => host(p.liveUrl) === from) : undefined);
}
