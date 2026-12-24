// Every 3D scene is drawn once, and nothing goes wrong while it is.
import { expect, test } from '@playwright/test';
import { chapterTexts, SITES, watch } from './sites';

for (const { site, chapters } of SITES) {
  for (const { id } of chapters) {
    test(`${site}/${id}: all scenes are drawn, also when touched`, async ({ page }) => {
      const { errors } = watch(page);
      const warnings: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'warning' && /shader|program|3D scene/i.test(message.text())) warnings.push(message.text());
      });
      await page.goto(`${site}/en/${id}/`);
      await expect(page.locator('.stage')).toHaveAttribute('data-mode', '3d', { timeout: 60_000 });
      for (const stop of Object.keys(chapterTexts(site, id, 'en').stops)) {
        await page.locator(`section#${stop}`).evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
        await expect(page.locator('.voyage')).toHaveAttribute('data-stop', stop);
        const press = page.locator('.toy-press');
        // Where the button is, without Playwright's own scrolling: the picture is still arriving.
        const at = (await press.count()) ? await press.boundingBox() : null;
        if (at) await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
        else await page.locator('.toy-dial input').fill('0.9');
        await page.waitForTimeout(700);
        await expect(page.locator('.stage')).toHaveAttribute('data-mode', '3d');
      }
      expect(warnings).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
  test(`${site}: the cover of the home page is drawn`, async ({ page }) => {
    const { errors } = watch(page);
    await page.goto(`${site}/en/`);
    await expect(page.locator('.stage')).toHaveAttribute('data-mode', '3d', { timeout: 60_000 });
    expect(errors).toEqual([]);
  });
}
