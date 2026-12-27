import type { ReactNode } from 'react';
import { Link } from '../router/Router';
import { siteConfig } from '../config/site';
import { isPreview } from '../config/mode';
import { contactChannel } from '../utils/contact';

interface Props {
  message: string;
  children: ReactNode;
  /** Used instead of the WhatsApp wording when only email, or nothing, is configured. */
  fallbackLabel?: string;
  className?: string;
  onClick?: () => void;
}

/** Every WhatsApp button on the site goes through here. */
export function ContactLink({ message, children, fallbackLabel = 'Contact me', className = 'button button--primary', onClick }: Props) {
  const c = contactChannel(message);
  if (c.kind === 'whatsapp')
    return (
      <a className={className} href={c.href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {children}
        <span className="sr-only"> (opens WhatsApp in a new tab)</span>
      </a>
    );
  // Preview builds keep the final wording so the design can be judged; the link leads to the setup note.
  const label = isPreview && c.kind === 'none' ? children : fallbackLabel;
  if (c.kind === 'none') return <Link className={className} to="contact" onClick={onClick}>{label}</Link>;
  return <a className={className} href={c.href} onClick={onClick}>{label}</a>;
}

export function SetupNote() {
  if (!isPreview || contactChannel('', siteConfig).kind === 'whatsapp') return null;
  return (
    <p className="setup-note">
      <strong>Setup note, only visible in preview.</strong> Add your number under <strong>My details</strong> in the edit form and every WhatsApp button starts working.
    </p>
  );
}
