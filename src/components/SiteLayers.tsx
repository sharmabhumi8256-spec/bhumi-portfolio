import { useEffect, useRef } from 'react';
import { useFollow } from '../hooks/useFollow';
import './SiteLayers.css';

const photo = `${import.meta.env.BASE_URL}images/layers-photo.webp`;

/** What each sheet of the 3D website holds, bottom to top. */
export const layers = [
  { id: 'brief', title: 'The brief', text: 'Who visits, what they need, and what you want them to do.' },
  { id: 'plan', title: 'The plan', text: 'Where everything goes, decided before anyone picks a colour.' },
  { id: 'design', title: 'The design', text: 'Type, colour and pictures that look like your business.' },
  { id: 'build', title: 'The build', text: 'The code that makes it fast, clickable and easy to update.' },
  { id: 'checks', title: 'The checks', text: 'Phones, forms, speed and Google, tested before launch.' },
] as const;

export interface View { shown: number; spread: number; tilt: number; focus?: number; live?: boolean }

/** A small website drawn as five real sheets in CSS 3D. It leans towards the cursor. */
export function SiteLayers({ view }: { view: View }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useRef(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { near.current = e.isIntersecting; });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  useFollow((x, y) => {
    if (!near.current || !ref.current) return;
    ref.current.style.setProperty('--px', ((x / innerWidth) * 2 - 1).toFixed(3));
    ref.current.style.setProperty('--py', ((y / innerHeight) * 2 - 1).toFixed(3));
  }, 0.07);
  const style = { '--spread': view.spread, '--tilt': view.tilt, '--n': view.shown } as React.CSSProperties;
  return (
    <div ref={ref} className="layers" data-live={!!view.live} style={style} aria-hidden="true">
      <div className="layers__stage">
        {layers.map((l, i) => (
          <div key={l.id} className={`sheet sheet--${l.id}`} style={{ '--i': i } as React.CSSProperties} data-in={i < view.shown} data-dim={view.focus !== undefined && view.focus !== i} data-focus={view.focus === i}>
            {l.id === 'brief' && <><p>Who visits?</p><p>What do they need?</p><p>What should they do next?</p></>}
            {l.id === 'plan' && <>{['nav', 'head', 'copy', 'btn', 'pic', 'c1', 'c2', 'c3'].map((k) => <s key={k} className={`at-${k}`} />)}</>}
            {l.id === 'design' && <><span className="at-nav">Your business</span><strong className="at-head">Look as good online as in person</strong><span className="at-copy">A clear page for the people you want to reach.</span><img className="at-pic" src={photo} alt="" loading="lazy" /><u className="at-c1" /><u className="at-c2" /><u className="at-c3" /></>}
            {l.id === 'build' && <><em className="at-btn">Book a visit</em><code className="at-nav">&lt;nav&gt;</code><code className="at-head">&lt;h1&gt;</code><code className="at-pic">&lt;img&gt;</code><code className="at-c1">&lt;a&gt;</code><code className="at-c2">&lt;a&gt;</code><code className="at-c3">&lt;a&gt;</code></>}
            {l.id === 'checks' && <>{['Works on phones', 'Loads quickly', 'Form reaches you', 'Google can read it'].map((t) => <q key={t}>{t}</q>)}</>}
          </div>
        ))}
      </div>
    </div>
  );
}
