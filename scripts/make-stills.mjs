// Photographs every 3D scene of a site: the pictures for browsers without
// WebGL, and the wide ones for the doors on the home and entry pages.
// Needs a fresh build of the site:
//
//   npm run build:site && node scripts/make-stills.mjs universe [chapter]
//
// CHROMIUM may name the browser to use. Without a graphics card it is slow, but it works.
import { mkdirSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { serve } from './serve-static.mjs';

/** Which stop stands for its chapter on the home page, and how its control is set for that. */
const COVERS = {
  universe: {
    'solar-system': ['saturn'], galaxies: ['milky'], stars: ['cradle'], 'black-holes': ['hole', 0.5], exoplanets: ['crowd'],
    'gravitational-waves': ['pair', 0.7], neutrinos: ['ice'], matter: ['web', 1], 'big-bang': ['glow', 1], 'how-we-know': ['mirror', 1],
  },
  matter: {
    solid: ['push', 0.5], water: ['ice'], magnets: ['spins', 0.35], switch: ['chip'], light: ['led'], floating: ['float'], climbing: ['cup', 1], thin: ['net', 0.9],
  },
  quantum: {
    'how-small': ['core'], light: ['ladder'], 'double-slit': ['single'], superposition: ['coin'],
    uncertainty: ['jail', 0.3], tunnelling: ['needle', 0.9], entanglement: ['secret', 0.3], antimatter: ['trap'], machines: ['computer'],
  },
};

const [site, only] = process.argv.slice(2);
if (!COVERS[site]) throw new Error('Which site? node scripts/make-stills.mjs universe');
const root = join(import.meta.dirname, '..', 'apps', site);
const out = join(root, 'out');
if (!existsSync(out)) throw new Error(`Build ${site} first: ${out} is missing`);
// The address the site was built for: `npm run build:site` puts it into a folder, `nx build` at the root. Its own files say which.
const base = /"([^"]*)\/_next\//.exec(readFileSync(join(out, 'en', 'index.html'), 'utf8'))?.[1];
if (base === undefined) throw new Error(`${out} doesn't look like a built site`);
const server = await serve(out, { base });
const at = `http://127.0.0.1:${server.port}${base}/en`;

const browser = await chromium.launch({
  ...(process.env.CHROMIUM && { executablePath: process.env.CHROMIUM }),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const SIZE = 720;
/** Narrower than the layout with words beside the picture: there the picture is dimmed where the words stand. */
const WIDE = { width: 1190, height: 1000 };

/** Without motion a scene shows one moment, always the same one. So it is done as soon as it stops changing. */
async function settled(page, options) {
  let before = Buffer.alloc(0);
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(900);
    const now = await page.screenshot({ timeout: 90_000, ...options });
    if (i > 1 && now.equals(before)) return now;
    before = now;
  }
  throw new Error('The picture never stood still');
}

async function save(picture, name, width, height, quality) {
  mkdirSync(join(root, 'public', 'stills', name, '..'), { recursive: true });
  await sharp(picture).resize(width, height).webp({ quality }).toFile(join(root, 'public', 'stills', `${name}.webp`));
  console.log(name);
}

const square = async (page) => {
  const box = await page.locator('.stage').boundingBox();
  return { clip: { x: box.x, y: box.y, width: SIZE, height: SIZE } };
};
/** A piece of the wide layout, with the thing a little above the middle: words stand below it. */
const around = async (page, width, height) => {
  const box = await page.locator('.stage').boundingBox();
  const [x, y] = [box.x + box.width / 2 - width / 2, box.y + box.height / 2 - height * 0.44];
  return { clip: { x: Math.max(0, Math.min(WIDE.width - width, x)), y: Math.max(0, Math.min(WIDE.height - height, y)), width, height } };
};

// The words and buttons over the picture stay out of it. So do the masks at its edge.
const BARE = '.toy, .rail, .motion, .site-header, .home-hero-text, .stop > *, .opening > * { visibility: hidden !important; } .stage { mask: none !important; }';
const sized = ({ width, height }) => `.voyage { --high: ${height}px !important; --edge: 0px !important; } .home-hero .stage { inset: 0 !important; width: ${width}px; height: ${height}px; }`;
const SQUARE = sized({ width: SIZE, height: SIZE });

async function open(page, path, css) {
  await page.goto(`${at}${path}`);
  await page.addStyleTag({ content: css });
  await page.waitForSelector('.stage[data-mode="3d"]', { timeout: 120_000 });
}
async function go(page, stop) {
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), stop);
  // While the next scene loads, the sky or the scene before it stands still too.
  await page.waitForSelector(`.stage[data-drawn="${stop}"]`, { timeout: 120_000 });
}

const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE * 2 }, reducedMotion: 'reduce' });
const chapters = readdirSync(join(out, 'en'), { withFileTypes: true }).filter((entry) => entry.isDirectory() && existsSync(join(out, 'en', entry.name, 'index.html'))).map((entry) => entry.name);
for (const chapter of chapters.filter((name) => !only || name === only)) {
  await page.setViewportSize({ width: SIZE, height: SIZE * 2 });
  await open(page, `/${chapter}/`, BARE + SQUARE);
  for (const stop of await page.locator('.stop').evaluateAll((sections) => sections.map(({ id }) => id))) {
    await go(page, stop);
    await save(await settled(page, await square(page)), `${chapter}/${stop}`, SIZE, SIZE, 74);
  }

  const cover = COVERS[site][chapter];
  if (!cover) throw new Error(`Say in COVERS which stop stands for ${chapter}`);
  await page.setViewportSize(WIDE);
  await open(page, `/${chapter}/`, BARE + sized(WIDE));
  await go(page, cover[0]);
  if (cover[1] !== undefined) await page.locator('.toy input[type="range"]').fill(String(cover[1]), { force: true });
  await save(await settled(page, await around(page, 990, 660)), `${chapter}/cover`, 1200, 800, 78);
}
if (!only || only === 'home') {
  await page.setViewportSize({ width: SIZE, height: SIZE });
  await open(page, '/', BARE + SQUARE);
  await save(await settled(page, await square(page)), 'home/cover', SIZE, SIZE, 74);
  await page.setViewportSize(WIDE);
  await open(page, '/', BARE + sized(WIDE));
  await save(await settled(page, await around(page, 1080, 810)), 'home/door', 1200, 900, 80);
}
await browser.close();
server.close();
