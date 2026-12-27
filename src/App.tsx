import { useEffect } from 'react';
import { CursorLabel } from './components/CursorLabel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { isPreview } from './config/mode';
import { projects, visibleProjects } from './data/projects';
import { About } from './pages/About';
import { CaseStudy } from './pages/CaseStudy';
import { Contact } from './pages/Contact';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { Process } from './pages/Process';
import { Services } from './pages/Services';
import { Work } from './pages/Work';
import { Router, useRoute } from './router/Router';
import { pageMeta } from './seo';
import { startSmoothScroll } from './utils/smooth';

const pages: Record<string, () => React.JSX.Element> = { '': Home, work: Work, services: Services, about: About, process: Process, contact: Contact };

function Page() {
  const route = useRoute();
  useEffect(() => { void startSmoothScroll(); }, []);
  useEffect(() => {
    const { title, description } = pageMeta(route);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [route]);
  const project = visibleProjects(projects, isPreview).find((p) => `work/${p.id}` === route);
  const View = pages[route] ?? NotFound;
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} key={route}>{project ? <CaseStudy project={project} /> : <View />}</main>
      <Footer invite={route !== 'contact'} />
      <CursorLabel />
    </>
  );
}

export default function App({ initial }: { initial?: string }) {
  return <Router initial={initial}><Page /></Router>;
}
