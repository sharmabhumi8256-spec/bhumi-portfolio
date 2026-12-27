import { useEffect, useRef, useState } from 'react';
import { navigation, siteConfig, whatsappMessages } from '../config/site';
import { Link, useRoute } from '../router/Router';
import { ContactLink } from './ContactLink';
import { Glass } from './Glass';
import './Header.css';

export function Header() {
  const [open, setOpen] = useState(false);
  const route = useRoute();
  /** Set while a section of its own colour is passing under the header. */
  const [over, setOver] = useState<string>();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const under = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target)));
      setOver([...under].map((el) => (el as HTMLElement).dataset.under)[0]);
    }, { rootMargin: `-38px 0px ${39 - innerHeight}px` });
    document.querySelectorAll('[data-under]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [route]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    const wide = matchMedia('(min-width: 861px)');
    const close = () => setOpen(false);
    addEventListener('keydown', esc);
    wide.addEventListener('change', close);
    return () => { removeEventListener('keydown', esc); wide.removeEventListener('change', close); };
  }, [open]);

  return (
    <header className="header" data-open={open} data-tone={over ?? (route && route !== 'contact' ? 'dark' : 'light')}>
      <Glass blur={4} bend={56} rim={22} />
      <Link className="header__name" to="" onClick={() => setOpen(false)}>{siteConfig.name}</Link>
      <ContactLink className="button button--small button--primary header__quick" message={whatsappMessages.general}>WhatsApp</ContactLink>
      <button ref={toggle} className="header__toggle" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="site-nav" className="header__nav" aria-label="Main">
        <ul>
          {navigation.map((n) => (
            <li key={n.route}><Link to={n.route} aria-current={route === n.route ? 'page' : route.startsWith(`${n.route}/`) ? 'true' : undefined} onClick={() => setOpen(false)}>{n.label}</Link></li>
          ))}
        </ul>
        <ContactLink className="button button--small button--primary" message={whatsappMessages.general} onClick={() => setOpen(false)}>WhatsApp</ContactLink>
      </nav>
    </header>
  );
}
