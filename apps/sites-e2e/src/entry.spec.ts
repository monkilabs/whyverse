// The page that leads to the sites, and the page for wrong addresses.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LOCALES, SITES, siteTexts, watch, WCAG } from './sites';

for (const locale of ['en', 'cs'] as const) {
  test.describe(`entry (${locale})`, () => {
    test.use({ locale });

    test('speaks the visitor’s language and leads to both sites in it', async ({ page }) => {
      const { outside, errors } = watch(page);
      await page.goto('');
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      for (const { site } of SITES) {
        const name = siteTexts(site, locale).site.name;
        await expect(page.getByRole('link', { name })).toHaveAttribute('href', `/${site}/${locale}/`);
      }
      await page.getByRole('link', { name: siteTexts('quantum', locale).site.name }).click();
      await expect(page).toHaveURL(`/quantum/${locale}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(siteTexts('quantum', locale).home['title'] ?? '');
      expect(outside).toEqual([]);
      expect(errors).toEqual([]);
    });

    test('an address that leads nowhere says so and offers both sites', async ({ page }) => {
      const response = await page.goto('universe/en/no-such-chapter/');
      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await page.getByRole('link', { name: siteTexts('universe', locale).site.name }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(siteTexts('universe', locale).home['title'] ?? '');
    });

    test('a site opened without a language finds it', async ({ page }) => {
      await page.goto('universe/');
      await expect(page).toHaveURL(`/universe/${locale}/`);
    });
  });
}

test('every chapter can be reached by its question, in the visitor’s language', async ({ page, request }) => {
  await page.goto('/#cs');
  const links = page.locator('.questions a');
  await expect(links).toHaveCount(SITES.flatMap(({ chapters }) => chapters).length);
  for (const { site, chapters } of SITES) {
    for (const { id } of chapters) {
      const address = `/${site}/cs/${id}/`;
      await expect(page.locator(`.questions a[href="${address}"]`)).toHaveText(siteTexts(site, 'cs').chapters[id]?.question ?? '', { useInnerText: true });
      expect((await request.get(address)).status()).toBe(200);
    }
  }
});

test('Whyverse leads back to the start in the language of the page', async ({ page }) => {
  await page.goto('quantum/cs/light/');
  await page.locator('.site-header').getByRole('link', { name: 'Whyverse' }).click();
  await expect(page).toHaveURL('/#cs');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Věda na dosah', { useInnerText: true });
});

test('CHAP-20 every page says its public address, and the pictures and icons it names are there', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const listed = Array.from(sitemap.matchAll(/<loc>https:\/\/whyverse\.org(.*?)<\/loc>/g), ([, path]) => path ?? '');
  expect(listed).toHaveLength(1 + LOCALES.length * SITES.reduce((sum, { chapters }) => sum + 1 + chapters.length, 0));
  for (const path of ['/', '/universe/en/', '/quantum/cs/light/']) {
    expect(listed).toContain(path);
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://whyverse.org${path}`);
    await expect(page).toHaveTitle(/Whyverse/);
    const files = await page.locator('link[rel~="icon"], link[rel="apple-touch-icon"], meta[property="og:image"]').evaluateAll((all) => all.map((one) => one.getAttribute('href') ?? one.getAttribute('content') ?? ''));
    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const file of files) expect((await request.get(new URL(file, 'https://whyverse.org').pathname)).status(), file).toBe(200);
  }
});

test('the language can be changed on the entry page', async ({ page }) => {
  await page.goto('');
  await page.getByRole('link', { name: 'CS', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Věda');
});

test('the entry page has no WCAG 2.2 A or AA violation', async ({ page }) => {
  await page.goto('');
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, at: nodes.map(({ target }) => target) }))).toEqual([]);
});
