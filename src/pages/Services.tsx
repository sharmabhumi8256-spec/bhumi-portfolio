import { useState } from 'react';
import { ContactLink } from '../components/ContactLink';
import { PageTitle } from '../components/PageTitle';
import { whatsappMessages } from '../config/site';
import { ProjectLinks } from '../components/ProjectLinks';
import { isPreview } from '../config/mode';
import { projects, visibleProjects } from '../data/projects';
import { serviceGroups, services } from '../data/services';
import { enquiryMessage } from '../utils/whatsapp';
import './Services.css';

/** Work shown under the service of the same name, for example the profiles managed on Google. */
const examples = (title: string) => visibleProjects(projects, isPreview).filter((p) => p.category === title);

export function Services() {
  const [open, setOpen] = useState<string | null>(services[0].id);
  return (
    <div className="services">
      <PageTitle title="Services"><p>What I can do for your business. Open one to see what it means in plain language and what is included.</p></PageTitle>
      <div data-under="light">
        {serviceGroups.map((group, i) => (
          <section key={group} className="services__band" aria-label={group}>
          <div className="wrap services__group">
            <h2>{group}</h2>
            <ul>
              {services.filter((s) => s.group === group).map((s) => {
                const on = open === s.id;
                return (
                  <li key={s.id} className="service" data-open={on}>
                    <h3><button type="button" id={`${s.id}-button`} aria-expanded={on} aria-controls={`${s.id}-panel`} onClick={() => setOpen(on ? null : s.id)}>{s.title}<i aria-hidden="true" /></button></h3>
                    <div className="service__panel" id={`${s.id}-panel`} role="region" aria-labelledby={`${s.id}-button`} inert={!on}>
                      <div>
                        <div className="service__inner">
                          <div>
                            <p>{s.plain}</p>
                            {!!s.technologies?.length && <p>Built with {s.technologies.join(', ')}.</p>}
                            {examples(s.title).map((p) => <p key={p.id} className="service__example"><strong>{p.title}</strong><ProjectLinks project={p} className="link" /></p>)}
                            <ContactLink className="link" message={whatsappMessages.service(s.title)} fallbackLabel={`Ask about ${s.title}`}>Ask about this on WhatsApp</ContactLink>
                          </div>
                          <ul>{s.includes.map((i) => <li key={i}>{i}</li>)}</ul>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          {i === serviceGroups.length - 1 && <div className="wrap"><div className="services__cta">
          <p>Not sure which one you need? Tell me about your business and we can work it out together.</p>
          <ContactLink message={enquiryMessage()} fallbackLabel="Send an enquiry">Ask on WhatsApp</ContactLink>
          </div></div>}
          </section>
        ))}
      </div>
    </div>
  );
}
