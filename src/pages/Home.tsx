import { useEffect, useRef, useState } from 'react';
import { layers, SiteLayers } from '../components/SiteLayers';
import { Stage } from './Stage';
import { about } from '../data/about';
import { services } from '../data/services';
import { Link } from '../router/Router';
import './Home.css';

function Layers() {
  const [focus, setFocus] = useState<number>();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOpen(e.isIntersecting), { rootMargin: '-35% 0px -25%' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className="inside" data-under="light" aria-labelledby="inside-title">
      <div className="wrap inside__grid">
        <div>
          <h2 id="inside-title" className="title">What goes into one web page</h2>
          <ul onPointerLeave={() => setFocus(undefined)}>
            {layers.map((l, i) => (
              <li key={l.id}><button type="button" aria-pressed={focus === i} onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus(i)} onClick={(e) => setFocus(e.detail && matchMedia('(hover: hover)').matches ? i : focus === i ? undefined : i)}><strong>{l.title}</strong><span>{l.text}</span></button></li>
            ))}
          </ul>
          <Link className="link" to="process">See how I build one, step by step</Link>
        </div>
        <SiteLayers view={{ shown: 5, spread: open || focus !== undefined ? 1 : 0.06, tilt: 1, focus }} />
      </div>
    </section>
  );
}

export function Home() {
  return (
    <>
      <Stage />
      <Layers />
      <section className="home-services" data-under="light" aria-labelledby="home-services-title">
        <div className="wrap">
          <h2 id="home-services-title">I can help with</h2>
          <p className="home-services__list">{services.map((s, i) => <span key={s.id}><Link to="services">{s.title}</Link>{i < services.length - 1 ? ', ' : '.'}</span>)}</p>
        </div>
      </section>
      <section className="home-about" data-under="dark" aria-label="What I believe">
        <div className="wrap"><p>{about.belief}</p><Link className="button" to="about">More about me</Link></div>
      </section>
    </>
  );
}
