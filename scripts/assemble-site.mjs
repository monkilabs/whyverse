// Joins the builds of all sites, the page that leads to them and the page for
// wrong addresses into dist/site: the folder that GitHub Pages hands out.
//
//   npm run build:site                        builds everything for / and joins it
//   BASE_PATH=/whyverse npm run build:site    … for that path
//
// Each site has to be built with NEXT_PUBLIC_BASE_PATH=$BASE_PATH/<site>;
// this script checks it, because a site built for another path loads nothing.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITES = ['universe', 'quantum'];
const LANGUAGES = ['en', 'cs'];
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
const root = join(import.meta.dirname, '..');
const from = join(root, 'site');
const out = join(root, 'dist', 'site');
const json = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));
const brand = json('packages/story/src/brand.json');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(from, out, { recursive: true, filter: (path) => !['page.html', 'texts'].includes(relative(from, path)) });

for (const site of SITES) {
  const built = join(root, 'apps', site, 'out');
  const home = join(built, 'en', 'index.html');
  if (!existsSync(home)) throw new Error(`Build ${site} first: ${home} is missing`);
  if (!readFileSync(home, 'utf8').includes(`"${base}/${site}/_next/`)) throw new Error(`${site} was built for another path than ${base}/${site}`);
  cpSync(built, join(out, site), { recursive: true });
}

const fonts = join(root, 'node_modules');
const FONTS = {
  'spectral-200.woff2': '@fontsource/spectral/files/spectral-latin-200-normal.woff2',
  'spectral-200-ext.woff2': '@fontsource/spectral/files/spectral-latin-ext-200-normal.woff2',
  'spectral-200-italic.woff2': '@fontsource/spectral/files/spectral-latin-200-italic.woff2',
  'spectral-300.woff2': '@fontsource/spectral/files/spectral-latin-300-normal.woff2',
  'spectral-300-ext.woff2': '@fontsource/spectral/files/spectral-latin-ext-300-normal.woff2',
  'spectral-300-italic.woff2': '@fontsource/spectral/files/spectral-latin-300-italic.woff2',
  'karla.woff2': '@fontsource-variable/karla/files/karla-latin-wght-normal.woff2',
  'karla-ext.woff2': '@fontsource-variable/karla/files/karla-latin-ext-wght-normal.woff2',
};
for (const [name, file] of Object.entries(FONTS)) cpSync(join(fonts, file), join(out, 'hub', name));

// The entry page and the page for wrong addresses are one page with other words.
// They hold every language; hub.js shows the visitor's.
const words = Object.fromEntries(LANGUAGES.map((language) => [language, json(`site/texts/${language}.json`)]));
const texts = Object.fromEntries(SITES.map((site) => [site, Object.fromEntries(LANGUAGES.map((language) => [language, json(`apps/${site}/src/texts/${language}.json`)]))]));
const safe = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const inAll = (pick) =>
  LANGUAGES.map((language) => {
    const text = pick(language);
    if (!text) throw new Error(`A text of the entry page is missing in ${language}: ${pick}`);
    return `<span lang="${language}">${safe(text)}</span>`;
  }).join('');
const { box, night, day, moon } = brand.sign;
const sign = `<svg class="sign" viewBox="0 0 ${box} ${box}" aria-hidden="true"><circle class="sign-night" cx="${night.cx}" cy="${night.cy}" r="${night.r}"/><path class="sign-day" d="${day}"/><circle class="sign-moon" cx="${moon.cx}" cy="${moon.cy}" r="${moon.r}"/></svg>`;

const { maker } = brand;
const { box: wordBox, shape } = json('packages/story/src/word.json');
const word = `<svg class="foot-word" viewBox="${wordBox}" aria-hidden="true"><path d="${shape}"/></svg>`;
const logo = `<svg viewBox="${maker.box}" aria-hidden="true"><path d="${maker.logo}"/></svg>`;

const doors = SITES.map(
  (site) => `
        <a class="door" href="${base}/${site}/en/" data-site="${site}">
          <img src="${base}/${site}/stills/home/door.webp" alt="" width="1200" height="900">
          <span class="words">
            <h2>${inAll((language) => texts[site][language].site.name)}</h2>
            <p>${inAll((language) => words[language][site])}</p>
          </span>
        </a>`,
).join('');
const questions = SITES.map(
  (site) => `
        <div>
          <h3><img src="${base}/${site}/sign.svg" alt="" width="64" height="64">${inAll((language) => texts[site][language].site.name)}</h3>
          <ul>${Object.keys(texts[site].en.chapters)
            .map((chapter) => `\n            <li><a href="${base}/${site}/en/${chapter}/" data-site="${site}" data-chapter="${chapter}">${inAll((language) => texts[site][language].chapters[chapter].question)}</a></li>`)
            .join('')}
          </ul>
        </div>`,
).join('');

const { heading, intro } = words.en;
const PAGES = {
  'index.html': {
    title: `${brand.name} · ${heading}`,
    heading: 'heading',
    intro: 'intro',
    meta: [
      `<meta name="description" content="${safe(intro)}">`,
      `<link rel="canonical" href="${brand.address}/">`,
      ...Object.entries({ type: 'website', site_name: brand.name, title: `${brand.name}: ${heading}`, description: intro, url: `${brand.address}/`, image: `${brand.address}/share.jpg`, 'image:width': 1200, 'image:height': 630 }).map(
        ([name, value]) => `<meta property="og:${name}" content="${safe(String(value))}">`,
      ),
      '<meta name="twitter:card" content="summary_large_image">',
    ].join('\n    '),
  },
  '404.html': { title: `Nothing here · Tady nic není · ${brand.name}`, heading: 'lostHeading', intro: 'lostIntro', meta: '<meta name="robots" content="noindex">' },
};
const page = readFileSync(join(from, 'page.html'), 'utf8');
for (const [name, own] of Object.entries(PAGES)) {
  const parts = { root: `${base}/`, code: brand.code, title: own.title, meta: own.meta, sign, doors, questions, maker: maker.address, copyright: `© ${maker.since} ${maker.name}`, logo, word };
  const filled = page.replace(/\{\{(t:)?(\w+)\}\}/g, (_all, isText, key) => {
    if (isText) return inAll((language) => words[language][key === 'heading' || key === 'intro' ? own[key] : key]);
    if (!(key in parts)) throw new Error(`site/page.html asks for {{${key}}}, which nobody knows`);
    return parts[key];
  });
  writeFileSync(join(out, name), filled);
}

// Every page in every language, for search engines.
const pages = SITES.flatMap((site) => LANGUAGES.flatMap((language) => readdirSync(join(out, site, language), { recursive: true }).filter((path) => path.endsWith('index.html')).map((path) => join(site, language, path))));
const addresses = ['', ...pages.map((path) => path.split(sep).join('/').replace(/index\.html$/, '')).sort()];
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.map((path) => `  <url><loc>${brand.address}/${path}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${brand.address}/sitemap.xml\n`);

// GitHub Pages would otherwise leave out folders that start with an underscore, such as _next.
writeFileSync(join(out, '.nojekyll'), '');
console.log(`dist/site is ready for ${base || '/'}: ${addresses.length} pages`);
