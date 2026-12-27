/** "The Select" becomes "the-select". */
export const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Accepts an address with or without https:// and drops anything that is not a web address. */
export function webAddress(raw?: string | null): string {
  const s = (raw ?? '').trim();
  if (!s) return '';
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return u.hostname.includes('.') ? u.href : '';
  } catch { return ''; }
}
