import { useEffect, useRef, useState } from 'react';
import { ContactLink } from '../components/ContactLink';
import { Glass } from '../components/Glass';
import { ProjectLinks } from '../components/ProjectLinks';
import { Shot } from '../components/ProjectCard';
import { isPreview } from '../config/mode';
import { siteConfig, whatsappMessages } from '../config/site';
import { findReferral, projects, visibleProjects, type Project } from '../data/projects';
import { Link } from '../router/Router';
import './Stage.css';

const work = visibleProjects(projects, isPreview).slice(0, 9);
const url = (p: string) => import.meta.env.BASE_URL + p;
/** Remembers that 3D works here, so coming back to the page restores the right scroll position. */
let ready = false;

/** Hero and selected work. One continuous 3D room where the device allows it, a plain gallery everywhere else. */
export function Stage() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const hit = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(ready);
  /** The device gets the still version for good. Until that is known, the wall behind the portrait stays empty. */
  const [still, setStill] = useState(false);
  const [active, setActive] = useState(-1);
  const [from, setFrom] = useState<Project>();

  // Read after hydration, because the server-made page cannot know where a visitor came from.
  useEffect(() => { queueMicrotask(() => setFrom(findReferral(work, location.search, document.referrer))); }, []);

  useEffect(() => {
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (ready || work.length < 3 || saver || matchMedia('(prefers-reduced-motion: reduce)').matches) { queueMicrotask(() => setStill(true)); return; }
    let on = true;
    import('../stage/scene').then((m) => { if (on && m.canRender() && scrollY < innerHeight * 0.6) { ready = true; setLive(true); } else setStill(true); }).catch(() => setStill(true));
    return () => { on = false; };
  }, []);

  useEffect(() => {
    if (!live) return;
    let stop: (() => void) | undefined, on = true;
    import('../stage/scene').then((m) => {
      if (!on || !root.current) return;
      try {
        stop = m.createScene({
          root: root.current, canvas: canvas.current!, hero: hero.current!, hit: hit.current!,
          steps: [...root.current.querySelectorAll<HTMLElement>('.step')], onActive: setActive,
          onSlow: () => { ready = false; setLive(false); setStill(true); },
        }, work.map((p) => ({ src: url(p.thumbnail.src), small: url(p.thumbnail.small ?? p.thumbnail.src), colour: p.colour ?? '#7d8f85' })));
      } catch { ready = false; setLive(false); setStill(true); }
    });
    return () => { on = false; stop?.(); };
  }, [live]);

  const lit = work[active];
  return (
    <section ref={root} className="stage" data-live={live} data-still={still} aria-labelledby="hero-title">
      {live && (
        <div className="stage__track"><div className="stage__view">
          <canvas ref={canvas} aria-hidden="true" />
          <div ref={hit} className="stage__hit" hidden={!lit}>{lit && <Link to={`work/${lit.id}`} data-cursor="Open project" tabIndex={-1} aria-hidden="true" />}</div>
        </div></div>
      )}
      <div ref={hero} className="hero">
        {!live && <div className="hero__wall" aria-hidden="true">{work.slice(0, 6).map((p) => <img key={p.id} src={url(p.thumbnail.small ?? p.thumbnail.src)} alt="" width={640} height={400} />)}</div>}
        <div className="hero__text">
          {from && <p className="referral">You came here from {from.client || from.title}. <Link to={`work/${from.id}`}>See what I did on it</Link></p>}
          <h1 className="hero__title" id="hero-title"><span>{siteConfig.greeting}</span> {siteConfig.headline}</h1>
          <p className="hero__support">{siteConfig.support}</p>
          <div className="actions">
            <Link className="button button--primary" to="work">Explore My Work</Link>
            <ContactLink className="button" message={whatsappMessages.general} fallbackLabel="Let's Work Together">Let's Work Together</ContactLink>
          </div>
          <p className="hero__facts">{siteConfig.title}<br />{siteConfig.skills}<br />{siteConfig.location}</p>
        </div>
        <figure className="hero__portrait"><img src={url(siteConfig.portrait.cutout)} alt={siteConfig.portrait.alt} width={1024} height={1280} fetchPriority="high" /></figure>
      </div>

      <div className="steps">
        <h2 className="steps__title">Selected work</h2>
        <ul>
          {work.map((p, i) => (
            <li key={p.id} className="step" data-side={i % 2 ? 'right' : 'left'} data-on={active === i}>
              <article className="step__text"><div className="step__panel">
                {live && <Glass blur={5} bend={80} rim={34} />}
                {!live && <Link className="step__shot card" to={`work/${p.id}`} data-cursor="Open project" aria-label={`Explore project: ${p.title}`}><Shot project={p} /></Link>}
                <h3>{p.title}</h3>
                <p>{p.line}</p>
                                {['autumn-ads', 'autumn-skills', 'the-select', 'aesthetics-vibe', 'photon-international', 'krisha-sales', 'photon-school', 'wood-decor'].includes(p.id) && <p className="step__credit">Developed as part of the <a href="https://autumnads.in/" target="_blank" rel="noopener noreferrer">Autumn Ads</a> team.</p>}
                <div className="actions">
                  <Link className="button" to={`work/${p.id}`}>See the project</Link>
                  <ProjectLinks project={{ ...p, instagramUrl: '', socialUrl: '', googleBusinessUrl: p.liveUrl ? '' : p.googleBusinessUrl, caseStudyUrl: '' }} className="link" />
                </div>
              </div></article>
            </li>
          ))}
          <li className="step step--end" data-side="left">
            <div className="step__text"><div className="step__panel">
              <p className="step__close">Yours could be next.</p>
              <div className="actions"><Link className="button button--primary" to="work">See all work</Link><Link className="button" to="contact">Start yours</Link></div>
            </div></div>
          </li>
        </ul>
      </div>
    </section>
  );
}
