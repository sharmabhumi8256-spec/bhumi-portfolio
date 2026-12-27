import { siteConfig } from '../config/site';
import { href } from '../router/routes';
import { whatsappUrl } from './whatsapp';

export type ContactChannel = { kind: 'whatsapp' | 'email' | 'none'; href: string };
type Details = Pick<typeof siteConfig, 'whatsappNumber' | 'email'>;

/** WhatsApp when configured, otherwise email, otherwise the contact page. Never a broken link. */
export function contactChannel(message: string, details: Details = siteConfig): ContactChannel {
  const wa = whatsappUrl(details.whatsappNumber, message);
  if (wa) return { kind: 'whatsapp', href: wa };
  if (details.email)
    return { kind: 'email', href: `mailto:${details.email}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(message)}` };
  return { kind: 'none', href: href('contact') };
}

export function socialLinks() {
  const all = [
    { label: 'Instagram', href: siteConfig.instagramUrl },
    { label: 'LinkedIn', href: siteConfig.linkedinUrl },
    { label: 'GitHub', href: siteConfig.githubUrl },
    { label: 'Email', href: siteConfig.email ? `mailto:${siteConfig.email}` : '' },
    { label: 'WhatsApp', href: whatsappUrl(siteConfig.whatsappNumber, '')?.replace(/\?text=$/, '') ?? '' },
  ];
  return all.filter((l) => l.href);
}
