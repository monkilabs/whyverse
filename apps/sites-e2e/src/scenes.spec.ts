// Every 3D scene is drawn once, and nothing goes wrong while it is.
import { expect, type Page, test } from '@playwright/test';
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
        await expect(page.locator('.stage')).toHaveAttribute('data-drawn', stop);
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

test.describe('without motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  /** The picture, once it has stopped changing. */
  async function settled(page: Page) {
    let before: Buffer = Buffer.alloc(0);
    await expect(async () => {
      const now = await page.locator('.stage').screenshot();
      const same = now.equals(before);
      before = now;
      expect(same).toBe(true);
    }).toPass({ timeout: 90_000, intervals: [700] });
    return before;
  }
  const go = async (page: Page, stop: string) => {
    await page.locator(`section#${stop}`).evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('.stage')).toHaveAttribute('data-drawn', stop);
  };

  test('STAGE-6 a press changes the picture, it stays so, and the next visit starts untouched', async ({ page }) => {
    await page.goto('universe/en/black-holes/');
    // Only the picture counts here, and not the words over it.
    await page.addStyleTag({ content: '.stop > *, .opening > *, .toy, .rail, .motion, .site-header { opacity: 0 !important; transition: none !important; }' });
    await go(page, 'calm');
    const untouched = await settled(page);
    await page.locator('.toy-press').click();
    const pressed = await settled(page);
    expect(pressed.equals(untouched)).toBe(false);
    // What it did stays, so the button is off, and a press on it changes nothing.
    await expect(page.locator('.toy-press')).toBeDisabled();
    await page.locator('.toy-press').click({ force: true });
    expect((await settled(page)).equals(pressed)).toBe(true);
    await go(page, 'photo');
    await go(page, 'calm');
    expect((await settled(page)).equals(untouched)).toBe(true);
  });
});
