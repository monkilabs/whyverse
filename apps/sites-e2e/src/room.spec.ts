// Words, pictures and buttons keep apart, on every page and in every window. A tool for the eye can miss one stop among so many: this looks at all of them.
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { LOCALES, SITES } from './sites';

/** A small laptop, a usual one and a large screen; a tablet both ways, and a small phone. */
const WINDOWS = [[1366, 650], [1440, 789], [1920, 1080], [1180, 750], [820, 1180], [360, 640]] as const;

for (const { site, chapters } of SITES) {
  for (const locale of LOCALES) {
    test(`CHAP-27 in /${site}/${locale}/ nothing runs into anything else, whatever the size of the window`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'It sets the size of the window itself.');
      test.setTimeout(240_000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const found: unknown[] = [];
      for (const { id } of chapters) {
        await page.goto(`${site}/${locale}/${id}/`);
        for (const [width, height] of WINDOWS) {
          await page.setViewportSize({ width, height });
          const collisions = await page.evaluate(() => {
            const wide = innerWidth >= 1200;
            /** Where the letters are, and not the box around them. */
            const letters = (element: Element) => {
              const range = document.createRange();
              range.selectNodeContents(element);
              const lines = Array.from(range.getClientRects()).filter((line) => line.width > 1 && line.height > 1);
              return { left: Math.min(...lines.map(({ left }) => left)), right: Math.max(...lines.map(({ right }) => right)), top: Math.min(...lines.map(({ top }) => top)), bottom: Math.max(...lines.map(({ bottom }) => bottom)) };
            };
            const box = (element: Element) => {
              const { left, right, top, bottom } = element.getBoundingClientRect();
              return { left, right, top, bottom };
            };
            const middle = (box(document.querySelector('.voyage') ?? document.body).right + box(document.querySelector('.voyage') ?? document.body).left) / 2;
            const still = document.querySelector('.stage-still')?.getBoundingClientRect();
            // In a still, the thing is two thirds as wide as the picture. A little air belongs to it.
            const radius = ((still?.width ?? 0) / 3) * 1.12;
            return Array.from(document.querySelectorAll('.opening, .stop')).flatMap((section) => {
              const words = Array.from(section.querySelectorAll('h1, .opening p, .stop-heading, .stop-main > :not(.stop-heading), .stop-more > *')).map((element) => {
                const summary = element.querySelector(':scope > summary');
                return { name: `${element.className || element.tagName} ${element.textContent?.slice(0, 20) ?? ''}`, ...(summary ? box(summary) : element.classList.contains('warn') ? box(element) : letters(element)) };
              });
              const buttons = Array.from(section.querySelectorAll('.more-open, .stop-know > .sources > summary, .onward')).map((element) => ({ name: element.textContent ?? '', ...box(element) }));
              const all = [...words, ...buttons];
              const where = section.id || 'opening';
              return [
                ...all.filter(({ left, right }) => left < 4 || right > document.documentElement.clientWidth - 4).map(({ name }) => `${where}: ${name} leaves the page`),
                ...(wide ? words.filter(({ left, right }) => left < middle + radius && right > middle - radius).map(({ name }) => `${where}: ${name} stands on the picture`) : []),
                ...all.flatMap((one, i) =>
                  all.slice(i + 1).filter((other) => Math.min(one.right, other.right) - Math.max(one.left, other.left) > 2 && Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top) > (words.includes(other) ? 8 : 1))
                    .map((other) => `${where}: ${one.name} runs into ${other.name}`),
                ),
              ];
            });
          });
          if (collisions.length > 0) found.push([id, width, height, collisions]);
        }
      }
      expect(found).toEqual([]);
    });
  }
}

test('CHAP-27 on a wide screen the first lines of both columns are level', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has one column.');
  await page.setViewportSize({ width: 1440, height: 789 });
  for (const path of ['universe/en/solar-system/', 'matter/cs/floating/', 'quantum/en/machines/']) {
    await page.goto(path);
    const tops = await page.locator('.stop').evaluateAll((stops) => stops.map((stop) => Array.from(stop.querySelectorAll('.stop-main, .stop-more')).map((column) => Math.round((column.firstElementChild?.getBoundingClientRect().top ?? 0) - stop.getBoundingClientRect().top))));
    expect([path, new Set(tops.flat()).size]).toEqual([path, 1]);
  }
});

/** Light may shine farther than the thing itself, and stars stand anywhere in the sky: the last step of the picture dims both behind words. */
const SHINES = new Set([
  'solar-system/sun', 'stars/colours', 'stars/giant', 'stars/neutron', 'solid/star', 'exoplanets/shadow', 'how-we-know/past', 'black-holes/asleep', 'black-holes/heart', 'neutrinos/through',
]);

for (const { site } of SITES) {
  test(`STAGE-9 the things in the pictures of ${site} fit between the words`, async ({ isMobile }) => {
    test.skip(isMobile, 'The pictures are the same everywhere.');
    const folder = fileURLToPath(new URL(`../../../dist/site/${site}/stills/`, import.meta.url));
    expect(existsSync(folder)).toBe(true);
    const wide: unknown[] = [];
    for (const chapter of readdirSync(folder)) {
      for (const file of readdirSync(`${folder}${chapter}`)) {
        const name = `${chapter}/${file.replace('.webp', '')}`;
        if (SHINES.has(name) || /cover|door/.test(name)) continue;
        const { data, info } = await sharp(`${folder}${chapter}/${file}`).greyscale().raw().toBuffer({ resolveWithObject: true });
        // A thing, and not a star: many bright points close together.
        const lit = (x: number, y: number) => (data[(y * info.width + x) * info.channels] ?? 0) > 80;
        let reach = 0;
        for (let x = 6; x < info.width - 6; x += 2) {
          let points = 0;
          for (let y = 6; y < info.height - 6; y += 2) {
            if (!lit(x, y)) continue;
            let near = 0;
            for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) if (lit(x + i, y + j)) near += 1;
            if (near >= 9) points += 1;
          }
          if (points >= 3) reach = Math.max(reach, Math.abs(x - info.width / 2));
        }
        // A thing of radius 1 fills two thirds of the picture.
        const radii = reach / (info.width * 0.33);
        if (radii > 1.16) wide.push([name, Number(radii.toFixed(2))]);
      }
    }
    expect(wide).toEqual([]);
  });
}
