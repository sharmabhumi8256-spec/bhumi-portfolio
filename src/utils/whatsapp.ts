export interface Enquiry {
  name?: string;
  service?: string;
  requirements?: string;
  budget?: string;
  timeline?: string;
}

/** Accepts a number typed in any common way (98…, 098…, +91 98…). Null when it can't be a real Indian mobile. */
export function normaliseNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, '').replace(/^0+/, '').replace(/^(?=[6-9]\d{9}$)/, '91');
  return /^91[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Official wa.me link, or null when no usable number is configured. */
export function whatsappUrl(number: string, message: string): string | null {
  const digits = normaliseNumber(number);
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}

const line = (label: string, value?: string) => (value?.trim() ? `${label} ${value.trim()}` : label);

/** The default enquiry. Anything the visitor filled in is placed after its label. */
export function enquiryMessage(e: Enquiry = {}): string {
  return [
    'Hi Bhumi! I visited your portfolio and would like to discuss a project with you.',
    '',
    line('My name/business:', e.name),
    line("Service I'm interested in:", e.service),
    line('Project requirements:', e.requirements),
    line('Estimated budget:', e.budget),
    line('Preferred timeline:', e.timeline),
    '',
    'Could you please share your process and pricing?',
    '',
    'Thank you!',
  ].join('\n');
}
