import { PageTitle } from '../components/PageTitle';
import { about } from '../data/about';
import { principles } from '../data/process';
import { skillGroups } from '../data/skills';
import { siteConfig } from '../config/site';
import './About.css';

export function About() {
  const [purpose, goal, place] = about.closing;
  return (
    <div className="about">
      <PageTitle title={about.heading} />
      <section className="about__intro" aria-label="Introduction"><div className="wrap">
        <div className="about__grid">
          <figure className="about__photo"><img src={import.meta.env.BASE_URL + siteConfig.portrait.original} alt={siteConfig.portrait.alt} width={1024} height={1280} /></figure>
          <div className="about__text">
            <p>{about.intro}</p>
            <p className="about__lead">{about.lead}</p>
            {about.body.map((t) => <p key={t}>{t}</p>)}
          </div>
        </div>
      </div></section>
      <section className="about__view" data-under="light" aria-label="What I believe"><div className="wrap">
        <p className="about__belief">{about.belief}</p>
        <div className="about__grid about__grid--close">
          <p className="about__goal">{goal}</p>
          <div className="about__text"><p>{purpose}</p><p>{place}</p></div>
        </div>
      </div></section>
      <section className="about__why" data-under="light"><div className="wrap">
        <div className="about__block">
          <h2>Why work with me</h2>
          <ul className="why">{principles.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
        </div>
      </div></section>
      <section className="about__skills" data-under="light"><div className="wrap">
        <div className="about__block">
          <h2>Skills and tools</h2>
          <dl className="skills">{skillGroups.map((g) => <div key={g.id}><dt>{g.title}</dt><dd>{g.skills.join(', ')}</dd></div>)}</dl>
        </div>
      </div></section>
    </div>
  );
}
