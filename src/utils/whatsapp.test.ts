import { describe, expect, it } from 'vitest';
import { contactChannel } from './contact';
import { enquiryMessage, normaliseNumber, whatsappUrl } from './whatsapp';

// A made-up number used only by these tests.
const TEST = '919999999999';

const DEFAULT = `Hi Bhumi! I visited your portfolio and would like to discuss a project with you.

My name/business:
Service I'm interested in:
Project requirements:
Estimated budget:
Preferred timeline:

Could you please share your process and pricing?

Thank you!`;

describe('WhatsApp link', () => {
  it('strips formatting from the number', () => expect(normaliseNumber('+91 (99999) 99-999')).toBe(TEST));
  it.each(['9999999999', '09999999999', '99999 99999', '+91 99999-99999'])('understands %j', (n) => expect(normaliseNumber(n)).toBe(TEST));
  it.each(['', 'WHATSAPP_NUMBER', '999999999', '911234567890', '91999'])('rejects %j', (n) => {
    expect(whatsappUrl(n, 'x')).toBeNull();
  });
  it('uses wa.me and keeps line breaks after encoding', () => {
    const url = whatsappUrl(TEST, enquiryMessage())!;
    expect(url.startsWith(`https://wa.me/${TEST}?text=Hi%20Bhumi!`)).toBe(true);
    expect(url).toContain('%0A%0AMy%20name%2Fbusiness%3A%0AService');
    expect(new URL(url).searchParams.get('text')).toBe(DEFAULT);
  });
  it('matches the agreed default message exactly', () => expect(enquiryMessage()).toBe(DEFAULT));
  it('adds visitor details, including & # and ₹', () => {
    const url = whatsappUrl(TEST, enquiryMessage({ name: 'Shah & Sons #1', budget: '₹40,000' }))!;
    const text = new URL(url).searchParams.get('text')!;
    expect(text).toContain('My name/business: Shah & Sons #1\n');
    expect(text).toContain('Estimated budget: ₹40,000\n');
  });
});

describe('contact fallback', () => {
  it('prefers WhatsApp', () => expect(contactChannel('hi', { whatsappNumber: TEST, email: 'a@b.in' }).kind).toBe('whatsapp'));
  it('falls back to email', () => expect(contactChannel('hi', { whatsappNumber: '', email: 'a@b.in' }).href).toMatch(/^mailto:a@b\.in/));
  it('never links to a placeholder', () => expect(contactChannel('hi', { whatsappNumber: 'WHATSAPP_NUMBER', email: '' }).href).toBe('/contact'));
});
