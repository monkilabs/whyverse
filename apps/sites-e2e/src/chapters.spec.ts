import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { chapterTexts, cutWords, expectNoSideways, LOCALES, sharedTexts, SITES, siteTexts, watch, WCAG } from './sites';

for (const { site, chapters } of SITES) {
  for (const { id } of chapters) {
    for (const locale of LOCALES) {
      const texts = chapterTexts(site, id, locale);
      const shared = sharedTexts(locale);
      const stops = Object.keys(texts.stops);

      test.describe(`${site}/${id} (${locale})`, () => {
        test('CHAP-2 CHAP-3 the picture and the list follow the visitor, down and up again', async ({ page }) => {
          const { outside, errors } = watch(page);
          await page.goto(`${site}/${locale}/${id}/`);
          await expect(page).toHaveTitle(`${siteTexts(site, locale).chapters[id]?.title} · ${siteTexts(site, locale).site.name} · Whyverse`);
          const current = page.getByRole('navigation', { name: shared.chapter['stops'] ?? '' }).locator('[aria-current="true"]');
          const voyage = page.locator('.voyage');

          for (const stop of [...stops, ...stops.toReversed().slice(1)]) {
            await page.locator(`section#${stop}`).evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
            await expect(current).toHaveAttribute('href', `#${stop}`);
            await expect(voyage).toHaveAttribute('data-stop', stop);
            await expect(page.locator(`section#${stop}`).getByRole('heading', { level: 2 })).toBeInViewport();
          }
          expect(await cutWords(page)).toEqual([]);
          const last = stops.at(-1) ?? '';
          await page.locator(`a[href="#${last}"]`).first().click();
          await expect(current).toHaveAttribute('href', `#${last}`);
          await expectNoSideways(page);
          expect(outside).toEqual([]);
          expect(errors).toEqual([]);
        });

        test('has no WCAG 2.2 A or AA violation, at any stop, with everything open', async ({ page }) => {
          test.slow();
          await page.goto(`${site}/${locale}/${id}/`);
          await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
          await page.locator('main details').evaluateAll((all) => all.forEach((details) => details.setAttribute('open', '')));
          const found: unknown[] = [];
          for (const stop of [...stops, 'game']) {
            await page.locator(`section#${stop}`).evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
            if (stop !== 'game') await expect(page.locator('.voyage')).toHaveAttribute('data-stop', stop);
            const scan = async (where: string) => {
              const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
              found.push(...violations.map((violation) => ({ where, id: violation.id, at: violation.nodes.map(({ target, failureSummary }) => `${target} ${failureSummary}`) })));
            };
            await scan(stop);
            if (stop === 'game') continue;
            const more = page.locator(`section#${stop} .more-open`);
            await more.evaluate((button: HTMLElement) => button.click());
            await expect(page.locator(`#${stop}-more`)).toBeVisible();
            await scan(`${stop}, with the sheet open`);
            await expectNoSideways(page);
            await page.keyboard.press('Escape');
            await expect(page.locator(`#${stop}-more`)).toBeHidden();
          }
          expect(found).toEqual([]);
        });
      });
    }

    test(`CHAP-1 ${site}/${id} can be read without scripts`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? '' });
      const page = await context.newPage();
      await page.goto(`${site}/en/${id}/`);
      const texts = chapterTexts(site, id, 'en');
      for (const [stop, { name }] of Object.entries(texts.stops)) {
        const heading = page.locator(`section#${stop}`).getByRole('heading', { level: 2, name });
        await heading.scrollIntoViewIfNeeded();
        await expect(heading).toBeVisible();
        for (const piece of await page.locator(`section#${stop} .piece:not(.arc-line)`).all()) {
          expect(await piece.evaluate((node) => node.checkVisibility({ opacityProperty: true, visibilityProperty: true })), `${stop}: ${await piece.textContent()}`).toBe(true);
        }
      }
      await context.close();
    });
  }
}
