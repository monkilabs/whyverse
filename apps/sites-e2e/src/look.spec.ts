// The look that all pages share (story.chapter, "The look"): a header that stays, things to press that can be told
// from things to read, a page that moves only with the visitor, one pair of fonts.
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { chapterTexts, cutWords, expectNoSideways, sharedTexts, SITES, siteTexts, WCAG } from './sites';

const PAGES = SITES.flatMap(({ site, chapters }) => [
  { name: `home of ${site}`, site, path: `${site}/en/` },
  { name: `${site}/${chapters[0]?.id}`, site, path: `${site}/en/${chapters[0]?.id}/` },
]);

const scrollTo = (page: Page, share: number) =>
  page.evaluate((part) => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * part, behavior: 'instant' }), share);
const scrolled = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

for (const { name, site, path } of PAGES) {
  test.describe(name, () => {
    test('CHAP-15 the header is there in the middle and at the end, and leads home', async ({ page }) => {
      await page.goto(path);
      const header = page.locator('.site-header');
      for (const share of [0.3, 0.6, 1]) {
        await scrollTo(page, share);
        await expect(header).toBeInViewport({ ratio: 1 });
        // In sight means on top: a press in the middle of the name reaches the name.
        const link = header.getByRole('link', { name: siteTexts(site, 'en').site.name });
        await link.click({ trial: true });
      }
      await header.getByRole('link', { name: siteTexts(site, 'en').site.name }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(siteTexts(site, 'en').home['title'] ?? '');
    });

    test('CHAP-16 what can be pressed has something amber, and nothing else has', async ({ page }) => {
      await page.goto(path);
      const { unmarked, misleading } = await page.evaluate(() => {
        const AMBER = 'rgb(238, 155, 0)';
        const PRESSABLE = 'a, button, summary, input, label';
        const seen = (element: Element) => element.checkVisibility() && element.getBoundingClientRect().width > 1;
        const painted = (element: Element) =>
          [null, '::before', '::after'].some((part) => {
            const style = getComputedStyle(element, part);
            if (part && style.content === 'none') return false;
            const border = [[style.borderTopWidth, style.borderTopColor], [style.borderLeftWidth, style.borderLeftColor]].some(([width, colour]) => parseFloat(width ?? '') > 0 && colour === AMBER);
            const line = style.textDecorationLine.includes('underline') && style.textDecorationColor === AMBER;
            const words = style.color === AMBER && (part !== null || Array.from(element.childNodes).some((node) => node.nodeType === 3 && node.textContent?.trim()));
            return words || border || line || style.backgroundColor === AMBER || style.backgroundImage.includes(AMBER);
          });
        const say = (element: Element) => `${element.tagName}.${element.className} ${element.textContent?.trim().slice(0, 40)}`;
        const all = Array.from(document.body.querySelectorAll('*')).filter(seen);
        return {
          // The names at the top are known as the ways home, the skip link is for keyboards, and a level of the game says itself which one is open.
          unmarked: all.filter((element) => element.matches('a, button, summary') && !element.matches('.brand, .site-name, .skip, [aria-current], [aria-pressed="true"], [aria-selected="true"], [aria-disabled="true"], :disabled'))
            .filter((element) => ![element, ...Array.from(element.querySelectorAll('*'))].some(painted)).map(say),
          misleading: all.filter((element) => !element.closest(PRESSABLE) && !element.closest('svg') && painted(element)).map(say),
        };
      });
      expect(unmarked).toEqual([]);
      expect(misleading).toEqual([]);
    });

    test('CHAP-16 a link in the words is underlined', async ({ page }) => {
      await page.goto(path);
      const bare = await page.locator('main p a, main .sources summary, main .question-front, main .pin-name').evaluateAll((all) =>
        all.filter((element) => !getComputedStyle(element).textDecorationLine.includes('underline') && !element.classList.contains('button')).map((element) => element.textContent),
      );
      expect(bare).toEqual([]);
    });

    test('CHAP-17 the page stays where a script, a link or a search left it', async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      for (const share of [0.13, 0.37, 0.52, 0.81, 0.44, 0.2]) {
        await scrollTo(page, share);
        const place = await scrolled(page);
        await page.waitForTimeout(700);
        expect(await scrolled(page)).toBe(place);
      }
    });

    test('has two font families and no other', async ({ page }) => {
      await page.goto(path);
      const families = await page.evaluate(() => [...new Set(Array.from(document.body.querySelectorAll('*')).map((element) => getComputedStyle(element).fontFamily.split(',')[0]?.replaceAll('"', '')))].sort());
      expect(families).toEqual(['Karla Variable', 'Spectral']);
    });
  });
}

test('CHAP-17 a wheel that stops near a section eases to its start, and leaves it freely', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has no wheel.');
  await page.goto('universe/en/stars/');
  await page.waitForLoadState('networkidle');
  const [first, second] = Object.keys(chapterTexts('universe', 'stars', 'en').stops);
  /** Where the page stands when a link leads to a stop. */
  const placeOf = async (stop = '') => {
    await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), stop);
    return scrolled(page);
  };
  const next = await placeOf(second);
  const start = await placeOf(first);
  await page.mouse.move(400, 300);
  // Three quarters of the way and then a little more: the page does the rest.
  await page.mouse.wheel(0, Math.round((next - start) * 0.6));
  await page.waitForTimeout(500);
  expect(await scrolled(page)).toBeLessThan(next - 150);
  await page.mouse.wheel(0, Math.round(next - 90 - (await scrolled(page))));
  await expect.poll(() => scrolled(page)).toBe(next);
  // A small step on: nothing pulls the visitor back.
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(700);
  expect(await scrolled(page)).toBe(next + 100);
  // And back again.
  await page.mouse.wheel(0, -60);
  await expect.poll(() => scrolled(page)).toBe(next);
});

test('in a tall window, no words are cut and the picture stays between them', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has the picture above the words.');
  await page.setViewportSize({ width: 1025, height: 992 });
  await page.goto('universe/en/solar-system/#jupiter');
  expect(await cutWords(page)).toEqual([]);
  const still = await page.locator('.stage-still').boundingBox();
  const words = await page.locator('#jupiter .stop-main').boundingBox();
  // In a still, the thing is two thirds as wide as the picture.
  expect(1025 / 2 + (still?.width ?? 0) / 3).toBeLessThan((words?.x ?? 0) + 30);
});

test('CHAP-21 more facts open in a sheet, and Escape, the cross and a press beside it close it', async ({ page, isMobile }) => {
  await page.goto('universe/en/solar-system/#jupiter');
  await page.waitForLoadState('networkidle');
  const button = page.locator('#jupiter .more-open');
  const sheet = page.getByRole('dialog', { name: 'Jupiter' });
  const closings: (() => Promise<void>)[] = [
    () => page.keyboard.press('Escape'),
    () => sheet.getByRole('button', { name: sharedTexts('en').chapter['close'] ?? '' }).click(),
    () => page.mouse.click(5, 90),
  ];
  for (const close of closings) {
    await button.click();
    await expect(sheet).toBeInViewport({ ratio: 0.99 });
    await expect(sheet).toBeFocused();
    // A press on its words is no press beside it.
    await sheet.getByRole('heading', { name: 'Europa: an ocean under the ice' }).click();
    await expect(sheet).toBeVisible();
    // The arrow keys turn the page, but not under an open sheet.
    await page.keyboard.press('ArrowRight');
    await close();
    await expect(sheet).toBeHidden();
    await expect(page.locator('.voyage')).toHaveAttribute('data-stop', 'jupiter');
  }
  // What doesn't fit scrolls in the sheet, and the page behind it stays.
  await page.setViewportSize({ width: 1024, height: 500 });
  await button.click();
  await expect(sheet).toBeInViewport({ ratio: 0.99 });
  const behind = await scrolled(page);
  if (!isMobile) {
    await page.mouse.move(500, 400);
    await page.mouse.wheel(0, 200);
    await expect.poll(() => sheet.evaluate((element) => element.scrollTop)).toBeGreaterThan(50);
    await page.waitForTimeout(500);
    expect(await scrolled(page)).toBe(behind);
  }
  await page.keyboard.press('Escape');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});

test('CHAP-2 a press on a stop leads exactly there: nothing of the stop before it is left', async ({ page }) => {
  const stops = Object.keys(chapterTexts('universe', 'stars', 'en').stops);
  await page.goto('universe/en/stars/');
  for (const stop of [stops[2], stops[1], stops.at(-1)]) {
    await page.locator(`.rail a[href="#${stop}"]`).click();
    // The words begin where the header, or on a phone the picture, ends.
    const gap = () => page.evaluate((id) => {
      const above = Array.from(document.querySelectorAll('.site-header, .rail, .voyage-scene')).filter((element) => innerWidth < 900 || !element.matches('.voyage-scene')).map((element) => element.getBoundingClientRect().bottom);
      return Math.round((document.getElementById(id ?? '')?.getBoundingClientRect().top ?? NaN) - Math.max(...above));
    }, stop);
    await expect.poll(gap).toBeLessThanOrEqual(1);
    await expect.poll(gap).toBeGreaterThanOrEqual(-20);
  }
});

for (const { site, chapters } of SITES) {
  test(`CHAP-18 the menu of ${site} leads from the last stop of a chapter to every other one`, async ({ page }) => {
    const from = chapters.at(-2)?.id ?? '';
    const names = siteTexts(site, 'cs').chapters;
    const last = Object.keys(chapterTexts(site, from, 'cs').stops).at(-1) ?? '';
    await page.goto(`${site}/cs/${from}/#${last}`);
    await expect(page.locator('.voyage')).toHaveAttribute('data-stop', last);
    const menu = page.locator('.menu');
    await menu.locator('summary').click();
    const links = menu.getByRole('link');
    await expect(links).toHaveCount(chapters.length);
    await expectNoSideways(page);
    // Each one can be reached: the menu scrolls in itself when the window is low.
    for (const link of await links.all()) {
      await link.scrollIntoViewIfNeeded();
      await link.click({ trial: true });
    }
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, at: nodes.map(({ target }) => target) }))).toEqual([]);
    const to = chapters.at(-1)?.id ?? '';
    await links.nth(chapters.length - 1).click();
    await expect(page).toHaveURL(new RegExp(`/${site}/cs/${to}/$`));
    await expect(menu.locator('details')).not.toHaveAttribute('open');
    await expect(menu.locator('summary')).toContainText(names[to]?.title.replaceAll('\u00a0', ' ') ?? to);
  });

  test(`CHAP-19 the footer of ${site} leads back to the top, and to the page of all sites`, async ({ page }) => {
    await page.goto(`${site}/cs/${chapters[0]?.id}/`);
    const footer = page.getByRole('contentinfo');
    await footer.getByRole('link', { name: sharedTexts('cs').site['top'] ?? '' }).click();
    await expect.poll(() => scrolled(page)).toBeLessThan(5);
    await footer.getByRole('link', { name: sharedTexts('cs').site['family'] ?? '' }).click();
    await expect(page).toHaveURL('/#cs');
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
  });
}

test('CHAP-12 the page of the last chapter leads to the other site', async ({ page }) => {
  for (const { site, chapters } of SITES) {
    const other = SITES.find((one) => one.site !== site)?.site ?? '';
    await page.goto(`${site}/en/${chapters.at(-1)?.id}/`);
    await page.getByRole('main').getByRole('link', { name: siteTexts(other, 'en').site.name }).click();
    await expect(page).toHaveURL(new RegExp(`/${other}/en/$`));
  }
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('CHAP-21 the sheet with more facts opens and closes', async ({ page }) => {
    await page.goto('universe/en/solar-system/');
    await page.locator('#jupiter .more-open').click();
    const sheet = page.locator('#jupiter-more');
    await expect(sheet).toBeVisible();
    await sheet.locator('.more-close').click();
    await expect(sheet).toBeHidden();
  });
  test('CHAP-18 the menu opens', async ({ page }) => {
    await page.goto('universe/en/stars/');
    await page.locator('.menu summary').click();
    await expect(page.locator('.menu').getByRole('link', { name: siteTexts('universe', 'en').chapters['galaxies']?.title ?? '' })).toBeVisible();
  });
});
