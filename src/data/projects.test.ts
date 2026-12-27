import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findReferral, projects, readProjects, visibleProjects } from './projects';

it('never publishes a sample project in the live build', () => {
  expect(visibleProjects([{ ...projects[0], sample: true }], false)).toHaveLength(0);
});
it('hides unpublished projects', () => {
  expect(visibleProjects([{ ...projects[0], published: false }], true)).toHaveLength(0);
});
it('has unique ids and every image file exists', () => {
  expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
  for (const p of projects) for (const src of [p.thumbnail.src, p.thumbnail.small, ...(p.images ?? []).map((i) => i.src)]) if (src) expect(existsSync(`public/${src}`), src).toBe(true);
});

it('recognises visitors who arrive from a client website', () => {
  const list = [{ ...projects[0], id: 'cafe', liveUrl: 'https://www.example.com/' }];
  expect(findReferral(list, '', 'https://example.com/')?.id).toBe('cafe');
  expect(findReferral(list, '?from=cafe', '')?.id).toBe('cafe');
  expect(findReferral(list, '?from=nobody', 'https://google.com/')).toBeUndefined();
  expect(findReferral(list, '', '')).toBeUndefined();
});

it('gives every live address over https', () => {
  for (const p of projects) if (p.liveUrl) expect(p.liveUrl).toMatch(/^https:\/\//);
});

describe('projects typed into the form', () => {
  const pics = { '/pictures/a.png': { src: 'images/projects/a.webp', small: 'images/projects/a-small.webp', colour: '#806040' } };
  it('needs only a title and a picture', () => {
    const [p] = readProjects([{ title: 'New Shop', picture: '/pictures/a.png' }], pics);
    expect(p).toMatchObject({ id: 'new-shop', published: true, colour: '#806040', liveUrl: '' });
    expect(p.line).not.toBe('');
  });
  it('leaves out half-finished entries instead of breaking', () => {
    expect(readProjects([{ title: 'No picture' }, { picture: '/pictures/a.png' }, { title: 'Lost', picture: '/pictures/gone.png' }, {}], pics)).toEqual([]);
  });
  it('copes with empty lists, missing https and repeated names', () => {
    const list = readProjects([1, 2].map(() => ({ title: 'Shop', picture: '/pictures/a.png', website: 'www.shop.in', features: null, tools: ['', 'WordPress'], show: false })), pics);
    expect(list.map((p) => p.id)).toEqual(['shop', 'shop-2']);
    expect(list[0]).toMatchObject({ liveUrl: 'https://www.shop.in/', tools: ['WordPress'], published: false });
  });
});
