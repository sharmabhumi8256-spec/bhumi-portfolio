import type { Project } from '../data/projects';
import { Link } from '../router/Router';
import './ProjectCard.css';
import { ProjectMedia } from './ProjectMedia';
import { Tilt } from './Tilt';

/** Marks the clicked picture so the browser can carry it into the project page. */
const carry = (e: React.MouseEvent<HTMLAnchorElement>) => {
  document.querySelectorAll<HTMLElement>('.shot').forEach((s) => { s.style.viewTransitionName = ''; });
  const shot = e.currentTarget.closest('.card')?.querySelector<HTMLElement>('.shot');
  if (shot) shot.style.viewTransitionName = 'project-picture';
};

export function Shot({ project: p, phone }: { project: Project; phone?: boolean }) {
  const mobile = phone && p.images?.find((i) => i.kind === 'mobile');
  return (
    <div className="shot">
      <ProjectMedia image={p.thumbnail} />
      {mobile && <ProjectMedia image={mobile} />}
    </div>
  );
}

export function ProjectCard({ project: p }: { project: Project }) {
  return (
    <li className="card" style={{ '--c': p.colour } as React.CSSProperties}>
      <Link to={`work/${p.id}`} data-cursor="Open project" onClick={carry} tabIndex={-1} aria-hidden="true"><Tilt><Shot project={p} /></Tilt></Link>
      <h2><Link to={`work/${p.id}`} onClick={carry}>{p.title}</Link></h2>
      <p>{p.line}{p.ownership === 'own' && ' My own business.'}</p>
    </li>
  );
}
