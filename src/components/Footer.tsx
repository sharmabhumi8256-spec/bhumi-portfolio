import { isPreview } from '../config/mode';
import { navigation, siteConfig, whatsappMessages } from '../config/site';
import { projects, visibleProjects } from '../data/projects';
import { Link } from '../router/Router';
import { socialLinks } from '../utils/contact';
import { ContactLink } from './ContactLink';
import './Footer.css';
import { Glass } from './Glass';
import { LiveText } from './LiveText';

const shots = visibleProjects(projects, isPreview).slice(0, 8).map((p) => import.meta.env.BASE_URL + (p.thumbnail.small ?? p.thumbnail.src));
const rows = [shots, [...shots.slice(4), ...shots.slice(0, 4)]];

export function Footer({ invite }: { invite: boolean }) {
  const social = socialLinks();
  return (
    <footer className="footer" data-under="dark">
      {invite && (
        <div className="invite">
          {/* The websites slide past behind the glass as the page scrolls. */}
          <div className="invite__reel" aria-hidden="true">
            {rows.map((r, i) => <div key={i}>{r.map((src) => <img key={src} src={src} alt="" width={640} height={400} loading="lazy" decoding="async" />)}</div>)}
          </div>
          <div className="invite__pane">
            <Glass blur={7} bend={110} rim={54} />
            <h2><LiveText text={"Have an Idea?\nLet's Make It Happen."} /></h2>
            <div className="actions">
              <Link className="button button--primary" to="contact">Start a project</Link>
              <ContactLink className="button" message={whatsappMessages.general} fallbackLabel="Ask a quick question">Ask a quick question on WhatsApp</ContactLink>
            </div>
          </div>
        </div>
      )}
      <div className="footer__bottom"><div className="wrap footer__base">
        <div className="footer__row">
          <p>{siteConfig.title}<br />{siteConfig.location}</p>
          <nav aria-label="Footer"><ul>{navigation.map((n) => <li key={n.route}><Link to={n.route}>{n.label}</Link></li>)}</ul></nav>
          {social.length > 0 && <ul aria-label="Social links">{social.map((s) => <li key={s.label}><a href={s.href} {...(s.href.startsWith('http') && { target: '_blank', rel: 'me noopener noreferrer' })}>{s.label}</a></li>)}</ul>}
        </div>
        <p className="footer__name">{siteConfig.name}</p>
        <p className="footer__legal">© <span suppressHydrationWarning>{new Date().getFullYear()}</span> {siteConfig.name}</p>
      </div></div>
    </footer>
  );
}
