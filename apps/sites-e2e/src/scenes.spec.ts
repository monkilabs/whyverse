// Every 3D scene is drawn once, and nothing goes wrong while it is.
import { expect, type Page, test } from '@playwright/test';
import sharp from 'sharp';
import { chapterTexts, LOCALES, SITES, watch } from './sites';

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

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`STAGE-11 the stars ${motion === 'reduce' ? 'stand still without motion' : 'flicker and move'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    // Mercury is small: beside it there are only stars.
    await page.goto('universe/en/solar-system/#mercury');
    await expect(page.locator('.stage')).toHaveAttribute('data-drawn', 'mercury');
    await page.addStyleTag({ content: '.stop > *, .opening > *, .toy, .rail, .motion, .site-header { opacity: 0 !important; transition: none !important; }' });
    await page.waitForTimeout(6000);
    const { width, height } = page.viewportSize()!;
    const corner = () => page.screenshot({ clip: { x: 0, y: height * 0.7, width: width * 0.25, height: height * 0.3 } });
    const before = await corner();
    await page.waitForTimeout(3000);
    expect((await corner()).equals(before)).toBe(motion === 'reduce');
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

  /** The line of a wide view in the picture: the rows or the columns of points that have the most light in them. */
  async function lineIn(picture: Buffer) {
    const { data, info } = await sharp(picture).greyscale().raw().toBuffer({ resolveWithObject: true });
    const upright = info.height > info.width;
    const [long, short] = upright ? [info.height, info.width] : [info.width, info.height];
    const lit = (along: number, across: number) => (data[(upright ? along * info.width + across : across * info.width + along) * info.channels] ?? 0) > 70;
    const count = (across: number) => Array.from({ length: long }, (_, along) => lit(along, across)).filter(Boolean).length;
    const light = Array.from({ length: short }, (_, across) => count(across));
    const bright = light.flatMap((points, across) => (points > Math.max(...light) / 4 ? [across] : []));
    // Its middle, because the Moon at its end is much smaller than the rest.
    const at = Math.round((bright[0]! + bright.at(-1)!) / 2);
    // The two ends: the first and the last piece that is larger than a star.
    const pieces: { from: number; to: number }[] = [];
    for (let along = 0; along < long; along++) {
      if (![-1, 0, 1].some((beside) => lit(along, at + beside))) continue;
      const last = pieces.at(-1);
      if (last && along - last.to <= 1) last.to = along;
      else pieces.push({ from: along, to: along });
    }
    const things = pieces.filter(({ from, to }) => to - from >= 2);
    return { upright, at, first: things[0]!, last: things.at(-1)! };
  }

  for (const locale of LOCALES) {
    test(`CHAP-29 in a wide view the names stand at the ends of the line, and the words clear of it (${locale})`, async ({ page }) => {
      await page.goto(`universe/${locale}/solar-system/#earth`);
      await expect(page.locator('.stage')).toHaveAttribute('data-drawn', 'earth');
      const question = page.locator('#earth .question');
      await question.locator('summary').click();
      await question.locator('.wide-open').click();
      const names = page.locator('.wide-ends span');
      // A large screen, a small laptop, a tablet both ways, and a small phone both ways.
      for (const [width, height] of [[1920, 1080], [1366, 650], [1180, 750], [820, 1180], [360, 640], [740, 360]] as const) {
        await page.setViewportSize({ width, height });
        // Another size of the window is no reason for the view to end.
        await expect(names).toHaveCount(2);
        const boxes = Object.fromEntries(await Promise.all(Object.entries({ stage: page.locator('.stage'), near: names.first(), far: names.last(), says: page.locator('.wide .toy-says'), back: page.locator('.wide button') })
          .map(async ([name, place]) => [name, (await place.boundingBox())!])));
        const { stage, near, far, says, back } = boxes as Record<'stage' | 'near' | 'far' | 'says' | 'back', { x: number; y: number; width: number; height: number }>;
        // Only the picture, without the words over it.
        const hide = await page.addStyleTag({ content: '.wide, .rail, .motion, .site-header { opacity: 0 !important; }' });
        const { upright, at, first, last } = await lineIn(await settled(page));
        await hide.evaluate((style) => (style as Element).remove());
        const middle = (box: typeof near) => (upright ? box.y + box.height / 2 - stage.y : box.x + box.width / 2 - stage.x);
        const [from, to] = upright ? [last, first] : [first, last];
        const where = `${width} × ${height}`;
        // From the thing below to what is far above, or from left to right.
        expect([where, 'near', Math.abs(middle(near) - (from.from + from.to) / 2) < (upright ? 12 : from.to - from.from)]).toEqual([where, 'near', true]);
        expect([where, 'far', Math.abs(middle(far) - (to.from + to.to) / 2) < 12]).toEqual([where, 'far', true]);
        // Half of Earth, and a little air.
        const half = ((upright ? stage.height : stage.width) / 60 / 2) * 1.05 + 2;
        for (const [name, box] of Object.entries({ near, far, says, back })) {
          const [low, high] = upright ? [box.x - stage.x, box.x + box.width - stage.x] : [box.y - stage.y, box.y + box.height - stage.y];
          expect([where, name, low > at + half || high < at - half]).toEqual([where, name, true]);
          expect([where, name, box.x >= 0 && box.x + box.width <= width && box.y >= stage.y && box.y + box.height <= height]).toEqual([where, name, true]);
        }
        expect([where, says.y + says.height <= back.y && (upright || near.y + near.height <= says.y)]).toEqual([where, true]);
      }
    });
  }
});
