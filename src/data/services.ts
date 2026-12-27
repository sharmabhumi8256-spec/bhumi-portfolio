import list from '../../content/services.json' with { type: 'json' };
import { slug } from '../utils/text.ts';

export interface Service {
  id: string;
  group: (typeof serviceGroups)[number];
  title: string;
  /** Plain-language explanation for a business owner. */
  plain: string;
  includes: string[];
  /** Optional. Frameworks or languages you actually use, e.g. ['PHP', 'MySQL']. Hidden while empty. */
  technologies?: string[];
}

export const serviceGroups = ['Design and build', 'Get found', 'Keep it moving'] as const;

/** The words live in content/services.json. */
export const services: Service[] = ((list as unknown as { services?: (Omit<Service, 'id'> & { id?: string })[] }).services ?? [])
  .filter((s) => s.title)
  .map((s, i) => ({ ...s, id: s.id || slug(s.title) || `service-${i + 1}`, plain: s.plain ?? '', includes: s.includes ?? [], group: serviceGroups.includes(s.group) ? s.group : serviceGroups[0] }));
