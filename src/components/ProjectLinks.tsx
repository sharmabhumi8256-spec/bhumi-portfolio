import type { Project } from '../data/projects';

/** A link appears only when its URL has been filled in. */
export function ProjectLinks({ project: p, className = 'button' }: { project: Project; className?: string }) {
  const links = [
    ['View Live Website', p.liveUrl],
    ['View Instagram', p.instagramUrl],
    ['View Social Page', p.socialUrl],
    ['View Business Profile', p.googleBusinessUrl],
    ['Read Case Study', p.caseStudyUrl],
  ] as const;
  return links.filter(([, u]) => u).map(([label, u]) => (
    <a key={label} className={className} href={u} target="_blank" rel="noopener noreferrer">{label}<span className="sr-only"> for {p.title} (new tab)</span></a>
  ));
}
