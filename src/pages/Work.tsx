import { useMemo, useState } from 'react';
import { ContactLink } from '../components/ContactLink';
import { PageTitle } from '../components/PageTitle';
import { ProjectCard } from '../components/ProjectCard';
import { isPreview } from '../config/mode';
import { projects, visibleProjects } from '../data/projects';
import { enquiryMessage } from '../utils/whatsapp';
import './Work.css';

const all = visibleProjects(projects, isPreview);
const categories = [...new Set(all.map((p) => p.category))];

export function Work() {
  const [filter, setFilter] = useState('All');
  const shown = useMemo(() => all.filter((p) => filter === 'All' || p.category === filter), [filter]);
  return (
    <div className="work">
      <PageTitle title="Work"><p>Work for schools, showrooms, a clinic, an agency and more. Everything here is live, so open it and look around.</p></PageTitle>
      <div className="work__body" data-under="light"><div className="wrap">
        {all.length === 0 ? (
          <div className="work__empty">
            <p>Case studies are being added here. Until then, ask me and I will share examples that match your kind of business.</p>
            <ContactLink message={enquiryMessage()} fallbackLabel="Ask for examples">Ask for examples on WhatsApp</ContactLink>
          </div>
        ) : (
          <>
            {categories.length > 1 && (
              <div className="filters" role="group" aria-label="Filter projects by category">
                {['All', ...categories].map((c) => <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>)}
              </div>
            )}
            <ul className="gallery">{shown.map((p) => <ProjectCard key={p.id} project={p} />)}</ul>
          </>
        )}
      </div></div>
    </div>
  );
}
