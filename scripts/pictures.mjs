// Prepares the pictures in content/pictures for the website: right shape, right size, small file.
// Runs by itself before every build. Any phone or computer screenshot will do as the original.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import sharp from 'sharp';

const from = 'content/pictures', to = 'public/images/projects';
const entries = JSON.parse(readFileSync('content/projects.json', 'utf8')).projects ?? [];
const phones = new Set(entries.map((e) => e.phonePicture).filter(Boolean));
const used = new Set(entries.flatMap((e) => [e.picture, e.phonePicture, ...(e.morePictures ?? [])]).filter(Boolean));
const mains = new Set(entries.map((e) => e.picture).filter(Boolean));
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
mkdirSync('src/generated', { recursive: true });

/** The main colour of a picture, evened out so it works as light in the 3D room. */
async function light(file) {
  const { dominant: d } = await sharp(file).resize(200).removeAlpha().toColourspace('srgb').stats();
  const { data } = await sharp(file).resize(1, 1).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const c = [0, 1, 2].map((i) => (data[i] * 2 + [d.r, d.g, d.b][i]) / 3), max = Math.max(...c, 1);
  return `#${c.map((v) => Math.round(Math.min(190, Math.max(60, (v / max) * 165))).toString(16).padStart(2, '0')).join('')}`;
}

const out = {}, names = new Set(), problems = [];
const files = new Set(readdirSync(from));
for (const path of used) {
  const file = decodeURIComponent(path.split('/').pop());
  if (!files.has(file)) { problems.push(`${file} is not in ${from}`); continue; }
  const stem = file.slice(0, -extname(file).length).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'picture';
  let name = stem;
  for (let n = 2; names.has(name); n++) name = `${stem}-${n}`;
  names.add(name);
  try {
    const src = `${from}/${file}`, box = phones.has(path) ? { width: 485, height: 992 } : { width: 1360, height: 850 };
    const save = (size, dest) => sharp(src).rotate().resize({ ...size, fit: 'cover', position: 'top' }).webp({ quality: 84 }).toFile(`${to}/${dest}`);
    await save(box, `${name}.webp`);
    out[path] = { src: `images/projects/${name}.webp` };
    if (mains.has(path)) {
      await save({ width: 640, height: 400 }, `${name}-small.webp`);
      Object.assign(out[path], { small: `images/projects/${name}-small.webp`, colour: await light(src) });
    }
  } catch (e) { problems.push(`${file} could not be read (${e.message})`); }
}
writeFileSync('src/generated/pictures.json', `${JSON.stringify(out, null, 2)}\n`);
console.log(`Pictures ready: ${Object.keys(out).length}`);
for (const p of problems) console.warn(`::warning::${p}. The project that uses it is shown without it.`);
