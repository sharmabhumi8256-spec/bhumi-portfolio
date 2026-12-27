# Bhumi Sharma: portfolio

React, TypeScript and Vite. The 3D room on the home page uses WebGL through OGL, a very small library that loads only when needed. Everything else uses the browser's own CSS.

Pages: Home, Work, one page per project, Services, About, Process, Contact, and a not-found page. The build writes a finished HTML file with its own title and description for each, which is what Google reads.

**To change your phone number, your projects or any text, and to put the site online, follow [UPDATE-MY-WEBSITE.md](UPDATE-MY-WEBSITE.md). No code needed.** The rest of this file is for developers.

## Run it on your computer

Install [Node.js](https://nodejs.org) 22 or newer, open a terminal in this folder, then:

```bash
npm install
npm run dev
```

Open the address it prints, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Live editing. Shows setup notes |
| `npm run build` | The real website, written to `dist/` |
| `npm run preview` | Opens the last build on your computer |
| `npm run build:preview` | Same as build, but includes setup notes |
| `npm test` | Tests the WhatsApp links and project data |
| `npm run lint` | Checks code quality |
| `npm run check` | Lists missing details |

## Where to edit things

| To change | File |
| --- | --- |
| Contact details, home page words, Google title, IDs | `content/settings.json` (form: My details) |
| Projects | `content/projects.json` (form: My work) |
| Services | `content/services.json` (form: Services) |
| About text | `content/about.json` (form: About me) |
| Which boxes the form shows | `.pages.yml` |
| Google titles of the other pages, WhatsApp opening messages | `src/config/site.ts` |
| The full enquiry message | `src/utils/whatsapp.ts` |
| Skills, process, "Why work with me" | `src/data/skills.ts`, `src/data/process.ts` |
| Colours, fonts, spacing | `src/styles/tokens.css` |
| Your photo | Replace `public/images/bhumi-sharma-cutout.webp` (background removed) and `bhumi-sharma.webp` (original) |
| Hero text and buttons | `src/pages/Stage.tsx` |
| The 3D room (order of moves, lights, camera) | `src/stage/scene.ts` |
| The layered 3D website | `src/components/SiteLayers.tsx` |

Pictures go in `content/pictures`. `scripts/pictures.mjs` runs before every build and writes the cropped, compressed versions.

## Put it on GitHub

Create an empty repository named `bhumi-portfolio` at https://github.com/new (no README), then:

```bash
git init
git add .
git commit -m "Portfolio website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/bhumi-portfolio.git
git push -u origin main
```

Later changes:

```bash
git add .
git commit -m "Describe what changed"
git push
```

GitHub publishes on every push to `main`, and runs lint, tests and build on pull requests.

## Publish with Vercel

1. Sign in at https://vercel.com with GitHub.
2. Choose **Add New, Project** and import `bhumi-portfolio`.
3. Leave the settings as detected (`vercel.json` sets them) and press **Deploy**.

No environment variables are needed. Every push to `main` publishes again.

### Your own domain

1. In the Vercel project, open **Settings, Domains** and add the domain.
2. Add the DNS records Vercel shows at the company where you bought it.
3. Put the final address, for example `https://your-domain.in`, in **My details, Your own domain**.

GitHub Pages is set up in `.github/workflows/publish.yml`, which fills in the folder name and address by itself. Use GitHub Pages or Vercel, not both.

## Google Search Console and Analytics

- **Search Console:** add your site at https://search.google.com/search-console and choose the HTML tag method. Paste only the `content` value into **My details, Google Search Console code**, save, then press Verify. Submit `sitemap.xml` afterwards .
- **Analytics:** create a GA4 property, copy the ID that starts with `G-` into **My details, Google Analytics ID**. Nothing is tracked until then. Analytics uses cookies, so add a privacy notice when you switch it on.

## The credit link for your clients' websites

Paste this at the bottom of a client's footer, with your real address:

```html
<a href="https://YOUR-DOMAIN.in/?from=PROJECT-ID" target="_blank" rel="nofollow noopener">Website by Bhumi Sharma</a>
```

- `PROJECT-ID` is the last part of that project's page address on your website. Visitors who click are greeted with "You came here from [client]" and a link to that project. If the project has a `liveUrl`, this usually works even without `?from=`.
- **Elementor:** edit the Footer template, add an HTML widget, paste, update. **Other WordPress themes:** Appearance, Widgets, Footer, Custom HTML.
- Keep `nofollow`. Google treats repeated footer links across many sites as link schemes, and this keeps you and your client safe. People can still click it.
- Ask the client before adding it, and use your own domain from the start so old links never break.

## Movement and cursor effects

| Effect | File |
| --- | --- |
| The 3D room: wall of websites, lights going down, walk past each project | `src/stage/scene.ts`, `shaders.ts` |
| Liquid glass (header, project cards, cursor label, footer) | `src/components/Glass.tsx`, `Glass.css` |
| Smooth wheel scrolling | `src/utils/smooth.ts` |
| Process scene | `src/pages/Process.tsx` |
| Letters that thin out near the cursor | `src/components/LiveText.tsx` |
| Pictures that lean towards the cursor | `src/components/Tilt.tsx` |
| Layered 3D website | `src/components/SiteLayers.tsx` |

The 3D room is replaced by a still gallery with the same words and links when a visitor asks for reduced motion, uses data saver, or has a device without a graphics chip. Search engines read that version too. To test 3D on a slow machine, add `?force3d` to the address.

Glass bends light in Chrome and Edge; Safari and Firefox show frosted glass. Cursor effects switch off on touch screens and for reduced motion; the 3D room works on phones. Everything works with a keyboard, and no information is available only through an effect. Page transitions use the browser's View Transitions; older browsers simply change page.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| `npm install` fails | Check `node -v` shows 22 or newer. Delete `node_modules` and try again |
| Vercel build fails | Run `npm run build` on your computer. The same error shows there, with the file and line |
| WhatsApp button goes to the contact page | The number is empty or not a ten-digit Indian mobile number |
| A project does not show | It needs a name, a main picture and **Show on my website** switched on |
| An image is missing | File names are case-sensitive on Vercel: `Shop.webp` is not `shop.webp` |
| Share preview shows no image | Apps cache old previews. Wait, or share the link with `?v=2` at the end |

## Credits

Typeface: Mona Sans by GitHub, SIL Open Font License. 3D: OGL, public domain (Unlicense). Smooth scrolling: Lenis (MIT).
