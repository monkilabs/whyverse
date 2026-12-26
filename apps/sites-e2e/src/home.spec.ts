import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { chapterTexts, expectNoSideways, LOCALES, SITES, siteTexts, watch, WCAG } from './sites';

for (const { site, chapters } of SITES) {
  for (const locale of LOCALES) {
    const texts = siteTexts(site, locale);
    test.describe(`home of ${site} (${locale})`, () => {
      test('HOME-1 shows all chapters, asks nobody else for anything and logs no error', async ({ page }) => {
        const { outside, errors } = watch(page);
        await page.goto(`${site}/${locale}/`);
        await expect(page).toHaveTitle(`${texts.site.name} · Whyverse`);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        for (const { id } of chapters) {
          const link = page.getByRole('main').getByRole('link', { name: texts.chapters[id]?.title ?? id, exact: true });
          await expect(link).toHaveAttribute('href', new RegExp(`/${site}/${locale}/${id}/?$`));
          await link.scrollIntoViewIfNeeded();
        }
        await expectNoSideways(page);
        await page.waitForLoadState('networkidle');
        expect(outside).toEqual([]);
        expect(errors).toEqual([]);
      });

      test('opens with the title, the introduction and the button in one window, also on a small laptop', async ({ page, isMobile }) => {
        test.skip(isMobile, 'A phone shows the picture first.');
        for (const size of [{ width: 1512, height: 705 }, { width: 1280, height: 640 }, { width: 1920, height: 1080 }]) {
          await page.setViewportSize(size);
          await page.goto(`${site}/${locale}/`);
          const name = await page.locator('.site-header .site-name').boundingBox();
          const title = await page.getByRole('heading', { level: 1 }).boundingBox();
          expect(title?.y).toBeGreaterThanOrEqual((name?.y ?? 0) + (name?.height ?? 0));
          await expect(page.locator('.home-hero .button')).toBeInViewport({ ratio: 1 });
        }
      });

      test('HOME-1 leads from the name of a stop straight to that stop', async ({ page }) => {
        const id = chapters.at(-2)?.id ?? '';
        const [stop, { name }] = Object.entries(chapterTexts(site, id, locale).stops)[2] ?? ['', { name: '' }];
        await page.goto(`${site}/${locale}/`);
        await page.getByRole('main').getByRole('link', { name, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`/${site}/${locale}/${id}/#${stop}$`));
        await expect(page.getByRole('heading', { name, exact: true })).toBeInViewport();
      });

      test('CHAP-18 the button of the menu shows its whole word on a phone', async ({ page }) => {
        for (const width of [360, 390]) {
          await page.setViewportSize({ width, height: 780 });
          await page.goto(`${site}/${locale}/`);
          expect(await page.locator('.menu-here').evaluate((word) => word.scrollWidth - word.clientWidth)).toBeLessThanOrEqual(0);
        }
      });

      test('has no WCAG 2.2 A or AA violation', async ({ page }) => {
        await page.goto(`${site}/${locale}/`);
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
        expect(violations.map(({ id, nodes }) => ({ id, at: nodes.map(({ target }) => target) }))).toEqual([]);
      });
    });
  }

  test(`HOME-6 ${site} leads to every other site`, async ({ page }) => {
    for (const other of SITES.map((one) => one.site).filter((one) => one !== site)) {
      await page.goto(`${site}/en/`);
      await page.getByRole('main').getByRole('link', { name: siteTexts(other, 'en').site.name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${other}/en/$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(siteTexts(other, 'en').home['title'] ?? '');
    }
  });
}
