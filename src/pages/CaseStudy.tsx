import { ContactLink } from '../components/ContactLink';
import { ProjectLinks } from '../components/ProjectLinks';
import { Shot } from '../components/ProjectCard';
import { ProjectMedia } from '../components/ProjectMedia';
import { isPreview } from '../config/mode';
import { whatsappMessages } from '../config/site';
import { projects, visibleProjects, type Project } from '../data/projects';
import { Link } from '../router/Router';
import './CaseStudy.css';

const all = visibleProjects(projects, isPreview);

export function CaseStudy({ project: p }: { project: Project }) {
  const next = all[(all.findIndex((x) => x.id === p.id) + 1) % all.length];
  const images = p.images ?? [];
  const pair = images.filter((i) => i.kind === 'before' || i.kind === 'after');
  const rest = images.filter((i) => !pair.includes(i));
  const facts = [['Client or brand', p.client], ['Type', p.ownership === 'own' ? 'My own business' : ''], ['Category', p.category], ['My role', p.role], ['Tools', p.tools?.join(', ')], ['Completed', p.completed]].filter(([, v]) => v);
  return (
    <>
      <article className="case">
        <div className="case__top" style={{ '--c': p.colour } as React.CSSProperties}><div className="wrap">
          <div className="case__back"><Link className="link" to="work">All work</Link></div>
          <header className="case__head">
            <h1>{p.title}</h1>
            <div>{p.sample && <p className="sample-tag">Placeholder for your own project</p>}<p className="case__lead">{p.description}</p></div>
          </header>
          <Shot project={p} phone />
        </div></div>
        <div className="wrap" data-under="light">
          <div className="case__grid">
            <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div>
              {p.objective && <><h2>The objective</h2><p>{p.objective}</p></>}
              {!!p.workCompleted?.length && <><h2>{p.liveUrl ? 'What the website has' : 'What it covers'}</h2><ul>{p.workCompleted.map((w) => <li key={w}>{w}</li>)}</ul></>}
              {!!p.verifiedResults?.length && <><h2>Results</h2><ul>{p.verifiedResults.map((w) => <li key={w}>{w}</li>)}</ul></>}
              <div className="actions">
                <ProjectLinks project={p} />
                <ContactLink message={whatsappMessages.project(p.title)} fallbackLabel="Discuss a similar project">Discuss a similar project on WhatsApp</ContactLink>
              </div>
            </div>
          </div>
          {pair.length > 0 && <div className="case__pair">{pair.map((i) => <figure key={i.src}><ProjectMedia image={i} /><figcaption>{i.kind === 'before' ? 'Before' : 'After'}</figcaption></figure>)}</div>}
          {rest.some((i) => i.kind !== 'mobile') && <div className="case__shots">
            {rest.filter((i) => i.kind !== 'mobile').map((i) => <ProjectMedia key={i.src} image={i} />)}
          </div>}
        </div>
      </article>
      {next.id !== p.id && <Link className="next" data-under="light" to={`work/${next.id}`}><span className="wrap">Next project<strong>{next.title}</strong></span></Link>}
    </>
  );
}
