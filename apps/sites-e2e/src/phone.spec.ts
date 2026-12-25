// What only a phone does. These tests run twice: in Chrome's engine, and in the one that every browser on an iPhone uses.
import { expect, test } from '@playwright/test';
import { atRest, chapterTexts, expectNoSideways, LOCALES, scrolled, scrollPage, SITES, siteTexts, watch } from './sites';

// Without 3D, as in the other phone tests: there it is a switch of Chrome's.
test.beforeEach(({ page }) => page.addInitScript(() => Reflect.deleteProperty(window, 'WebGL2RenderingContext')));

for (const { site, chapters } of SITES) {
  for (const locale of LOCALES) {
    test(`CHAP-24 the browser keeps every page of ${site} as it was sent (${locale})`, async ({ page }) => {
      test.slow();
      const { errors } = watch(page);
      for (const path of ['', ...chapters.map(({ id }) => `${id}/`)]) {
        await page.goto(`${site}/${locale}/${path}`);
        await page.waitForLoadState('networkidle');
        await expectNoSideways(page);
        expect([path, errors]).toEqual([path, []]);
      }
    });
  }
}

for (const path of ['', 'universe/en/', 'quantum/cs/light/']) {
  test(`CHAP-23 nothing of /${path} is ever above the header`, async ({ page }) => {
    await page.goto(path);
    for (const share of [0.3, 1]) {
      await scrollPage(page, { share });
      expect(await scrolled(page)).toBeGreaterThan(300);
      const { whole, header, moved } = await page.evaluate(() => ({
        // A page as high as the window has nothing that could be anywhere else.
        whole: document.documentElement.scrollHeight - innerHeight,
        header: document.querySelector('header')?.getBoundingClientRect().top,
        moved: scrollY,
      }));
      expect({ whole, header, moved }).toEqual({ whole: 0, header: 0, moved: 0 });
    }
  });
}

test('CHAP-23 a page begins at its top, an address leads to its place, and going back to where the visitor was', async ({ page }) => {
  await page.goto('universe/en/');
  const stars = page.getByRole('main').getByRole('link', { name: siteTexts('universe', 'en').chapters['stars']?.title ?? '', exact: true });
  await stars.scrollIntoViewIfNeeded();
  const place = await atRest(page);
  expect(place).toBeGreaterThan(300);
  // The second time without a moment to look around.
  for (const looks of [true, false]) {
    await stars.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(chapterTexts('universe', 'stars', 'en').title);
    if (looks) expect(await scrolled(page)).toBe(0);
    await page.goBack();
    await expect(page.locator('.home-hero')).toBeAttached();
    await expect.poll(() => scrolled(page)).toBe(place);
  }
});

test('CHAP-23 an address opens right at its place, without gliding through what comes before', async ({ page }) => {
  await page.addInitScript(() => {
    const places = new Set<number>();
    Object.assign(window, { places });
    const look = () => {
      const part = document.querySelector('.site-scroll');
      if (part) places.add(Math.round(part.scrollTop));
      requestAnimationFrame(look);
    };
    look();
  });
  await page.goto('universe/en/solar-system/#saturn');
  await expect(page.locator('.voyage')).toHaveAttribute('data-stop', 'saturn');
  await atRest(page);
  // It may move by a line or two when the letters come in, but nobody sees Mercury on the way.
  const seen = await page.evaluate(() => [...(window as unknown as { places: Set<number> }).places]);
  expect([seen, seen.length < 8]).toEqual([seen, true]);
  const gap = await page.evaluate(() => (document.getElementById('saturn')?.getBoundingClientRect().top ?? 0) - (document.querySelector('.rail')?.getBoundingClientRect().bottom ?? 0));
  expect(Math.abs(gap)).toBeLessThanOrEqual(1);
});

for (const [site, id] of [['universe', 'black-holes'], ['matter', 'water'], ['quantum', 'uncertainty']] as const) {
  test(`CHAP-22 in ${site}/${id} each stop brings its own picture, and its words then have the whole window`, async ({ page }) => {
    test.slow();
    await page.goto(`${site}/en/${id}/`);
    await page.waitForLoadState('networkidle');
    const end = await page.evaluate(() => (document.getElementById('game')?.getBoundingClientRect().top ?? 0) - 200);
    const wrong: unknown[] = [];
    const highest: Record<string, number> = {};
    // Down in steps, and up again in others.
    const places = [...Array.from({ length: Math.ceil(end / 90) }, (_, step) => step * 90), ...Array.from({ length: Math.ceil(end / 170) }, (_, step) => end - step * 170)];
    for (const top of places) {
      await scrollPage(page, { top });
      const seen = await page.evaluate(async () => {
        // The page answers in the next frame, and draws its answer in the one after it.
        for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
        const head = document.querySelector('.rail')?.getBoundingClientRect().bottom ?? 0;
        const scene = document.querySelector('.voyage-scene')?.getBoundingClientRect() ?? new DOMRect();
        const shown = document.querySelector<HTMLImageElement>('.stage-still')?.src.split('/').at(-1)?.replace('.webp', '');
        return Array.from(document.querySelectorAll('.opening, .stop')).map((section) => {
          const from = Math.max(head, section.getBoundingClientRect().top);
          const words = section.querySelector('h1, h2')?.getBoundingClientRect().top ?? 0;
          return { id: section.id, room: Math.min(innerHeight, words) - from, words, above: scene.top - from, shown, head };
        });
      });
      const first = seen[1]?.id;
      for (const { id: stop, room, above, words, shown, head } of seen) {
        // A stop with room for its picture in the window has it exactly there.
        if (room > 1 && (shown !== (stop || first) || Math.abs(above) > 1)) wrong.push({ top, stop, room, shown, above });
        if (words > head) highest[stop] = Math.min(highest[stop] ?? Infinity, words - head);
      }
    }
    expect(wrong).toEqual([]);
    // Each name got up to the header.
    for (const [stop, distance] of Object.entries(highest)) expect([stop, distance < 100]).toEqual([stop, true]);
  });
}

test('CHAP-9 the button of the picture can be pressed, and the words cover it on their way up', async ({ page }) => {
  await page.goto('universe/en/solar-system/#jupiter');
  await expect(page.locator('.voyage')).toHaveAttribute('data-stop', 'jupiter');
  await atRest(page);
  const button = page.locator('.toy-press');
  await button.tap();
  await expect(button).toBeDisabled();
  await scrollPage(page, { top: (await scrolled(page)) + 330 });
  const top = await page.evaluate(() => {
    const { left, top: y, width, height } = document.querySelector('.toy-press')?.getBoundingClientRect() ?? new DOMRect();
    return document.elementFromPoint(left + width / 2, y + height / 2)?.closest('.stop')?.id;
  });
  expect(top).toBe('jupiter');
});
