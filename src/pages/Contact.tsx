import { useState } from 'react';
import { ContactLink, SetupNote } from '../components/ContactLink';
import { LiveText } from '../components/LiveText';
import { isPreview } from '../config/mode';
import { siteConfig, whatsappMessages } from '../config/site';
import { services } from '../data/services';
import { contactChannel } from '../utils/contact';
import { enquiryMessage, type Enquiry } from '../utils/whatsapp';
import './Contact.css';

export function Contact() {
  const [e, setE] = useState<Enquiry>({});
  const set = (k: keyof Enquiry) => (ev: { target: { value: string } }) => setE({ ...e, [k]: ev.target.value });
  const message = enquiryMessage(e);
  const pending = contactChannel(message).kind === 'none' && !isPreview;

  return (
    <section className="contact" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <div>
          <h1 id="contact-title"><LiveText text={"Have an Idea?\nLet's Make It Happen."} /></h1>
          <p className="contact__text">Whether you're planning a new website, improving your online presence, or bringing a business idea to life, let's discuss how we can work together.</p>
          {siteConfig.availability && <p className="contact__text"><strong>{siteConfig.availability}</strong></p>}
          {!pending && <ContactLink className="contact__quick" message={whatsappMessages.general} fallbackLabel="Just have a quick question?">Just have a quick question? Message me</ContactLink>}
          {siteConfig.email && <p className="contact__email">Prefer email? <a className="link" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>}
        </div>
        {pending ? (
          <p className="contact__form">My contact details are being updated. Please check back shortly.</p>
        ) : (
          <div className="contact__form">
            <p>Fill in what you know. It becomes a WhatsApp message that you can read and change before you send it.</p>
            <div className="contact__fields">
              <label>Your name or business<input id="brief-name" value={e.name ?? ''} onChange={set('name')} autoComplete="organization" /></label>
              <label>Service<select id="brief-service" value={e.service ?? ''} onChange={set('service')}><option value="">Choose one</option>{services.map((s) => <option key={s.id}>{s.title}</option>)}<option>Not sure yet</option></select></label>
              <label className="contact__wide">What do you need?<textarea id="brief-need" rows={3} maxLength={800} value={e.requirements ?? ''} onChange={set('requirements')} /></label>
              <label>Budget in ₹<input id="brief-budget" value={e.budget ?? ''} onChange={set('budget')} /></label>
              <label>Timeline<input id="brief-timeline" value={e.timeline ?? ''} onChange={set('timeline')} /></label>
            </div>
            <SetupNote />
            <ContactLink className="button button--primary contact__send" message={message} fallbackLabel="Email your enquiry">Let's Talk on WhatsApp</ContactLink>
          </div>
        )}
      </div>
    </section>
  );
}
