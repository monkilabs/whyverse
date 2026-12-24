// Minigames, played with the keyboard alone, and what the home page remembers of them.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { chapterTexts, sharedTexts, SITES, siteTexts, watch } from './sites';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
const shared = sharedTexts('en');

/** The part of Slingshot's contract that a test needs to find a good aim. Loaded when it does. */
interface Level { par: number; power: { min: number; max: number } }
interface Slingshot {
  LEVELS: readonly Level[];
  flyProbe(level: Level, aim: { angle: number; power: number }): { stars: number };
}
const slingshot = async (): Promise<Slingshot> => {
  const from = (file: string) => import(new URL(`../../universe/src/units/slingshot/src/${file}.ts`, import.meta.url).href);
  return { ...(await from('levels')), ...(await from('flight')) };
};

/** Presses Tab until the element has the focus, the way a visitor without a mouse gets there. */
async function tabTo(page: Page, element: Locator) {
  for (let presses = 0; presses < 250; presses += 1) {
    if (await element.evaluate((node) => node === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('250 presses of Tab did not reach the element.');
}

/** Moves a slider with the arrow keys alone. */
async function setByKeys(page: Page, slider: Locator, value: number) {
  await tabTo(page, slider);
  const step = Number(await slider.getAttribute('step')) || 1;
  const steps = Math.round((value - Number(await slider.inputValue())) / step);
  for (let i = 0; i < Math.abs(steps); i += 1) await page.keyboard.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft');
  await expect(slider).toHaveValue(String(value));
}

/** Plays the first level of the tunnelling chapter with the keyboard alone, and wins it at once. */
async function winTunnelling(page: Page) {
  const { game } = chapterTexts('quantum', 'tunnelling', 'en');
  await page.goto('quantum/en/tunnelling/');
  const area = page.locator('#game');
  await tabTo(page, area.getByRole('button', { name: shared.game['start'] ?? '', exact: true }));
  await page.keyboard.press('Enter');
  await setByKeys(page, area.getByRole('slider', { name: game.controls['thick'] ?? '' }), 0.25);
  await tabTo(page, area.getByRole('button', { name: game.check ?? '' }));
  await page.keyboard.press('Enter');
  await expect(area.getByText(game.levels['half']?.takeaway ?? '')).toBeVisible();
}
const doorOfTunnelling = (page: Page) => page.getByRole('main').getByRole('listitem').filter({ hasText: siteTexts('quantum', 'en').chapters['tunnelling']?.title ?? '' });

test('LAB-9 a quantum minigame can be won with the keyboard alone, and the home page shows its stars', async ({ page }) => {
  await winTunnelling(page);
  await page.goto('quantum/en/');
  await expect(doorOfTunnelling(page)).toContainText('3 stars of 9');
});

test('PROG-3 a browser that keeps nothing still shows the stars on the way from the chapter to the home page', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('The operation is insecure.', 'SecurityError'); } });
  });
  await winTunnelling(page);
  await page.getByRole('link', { name: shared.chapter['allChapters'] ?? '' }).click();
  await expect(page).toHaveURL(/\/quantum\/en\/$/);
  await expect(doorOfTunnelling(page)).toContainText('3 stars of 9');
});

test('SLING-11 the first level of Slingshot can be won with the keyboard alone', async ({ page }) => {
  test.slow();
  await page.goto('universe/en/solar-system/');
  const area = page.locator('#game');
  await tabTo(page, area.getByRole('button', { name: shared.game['start'] ?? '', exact: true }));
  await page.keyboard.press('Enter');
  const [angle, power] = [area.getByRole('slider').nth(0), area.getByRole('slider').nth(1)];
  const from = { angle: Number(await angle.inputValue()), power: Number(await power.inputValue()) };

  // The three-star aim that takes the fewest key presses.
  const { launch, won } = (chapterTexts('universe', 'solar-system', 'en') as unknown as { slingshot: { launch: string; won: string } }).slingshot;
  const { LEVELS, flyProbe } = await slingshot();
  const level = LEVELS[0];
  if (!level) throw new Error('Slingshot has no levels');
  let best = { angle: 0, power: 0, presses: Infinity };
  for (let force = level.power.min; force <= Math.min(level.par, level.power.max); force += 1) {
    for (let degrees = 0; degrees < 360; degrees += 1) {
      const presses = Math.abs(degrees - from.angle) + Math.abs(force - from.power);
      if (presses > 0 && presses < best.presses && flyProbe(level, { angle: degrees, power: force }).stars === 3) best = { angle: degrees, power: force, presses };
    }
  }
  await setByKeys(page, angle, best.angle);
  await setByKeys(page, power, best.power);
  await tabTo(page, area.getByRole('button', { name: launch, exact: true }));
  await page.keyboard.press('Enter');
  await expect(area.getByText(won)).toBeVisible();
});

test('CHAP-11 with less motion the chapter starts still, and one button starts it', async ({ page }) => {
  await page.goto('universe/en/galaxies/');
  await expect(page.locator('.voyage')).toHaveAttribute('data-moving', 'false');
  await page.getByRole('button', { name: shared.chapter['play'] ?? '' }).click();
  await expect(page.locator('.voyage')).toHaveAttribute('data-moving', 'true');
});

test('CHAP-4 the arrow keys go from stop to stop', async ({ page }) => {
  await page.goto('quantum/en/light/#energy');
  await expect(page.locator('.voyage')).toHaveAttribute('data-stop', 'energy');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.voyage')).toHaveAttribute('data-stop', 'ladder');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.voyage')).toHaveAttribute('data-stop', 'energy');
});

for (const { site, chapters } of SITES) {
  for (const { id } of chapters) {
    test(`SLING-16 LAB-1 the minigame of ${site}/${id} starts with all of its pictures`, async ({ page }) => {
      const { errors } = watch(page);
      await page.goto(`${site}/en/${id}/`);
      const area = page.locator('#game');
      await area.getByRole('button', { name: shared.game['start'] ?? '', exact: true }).click();
      await expect(area.getByRole('slider').or(area.getByRole('radio')).or(area.getByRole('button')).first()).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });
  }
}

test('CHAP-14 the address names the place the visitor came to rest at', async ({ page }) => {
  await page.goto('universe/en/solar-system/');
  const go = (id: string) => page.locator(`section#${id}`).evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
  await go('saturn');
  await expect(page).toHaveURL(/#saturn$/);
  await page.keyboard.press('End');
  await expect(page).toHaveURL(/#game$/);
  await go('beyond');
  await expect(page).toHaveURL(/#beyond$/);
  await go('sun');
  await expect(page).toHaveURL(/#sun$/);
  await page.keyboard.press('Home');
  await expect(page).toHaveURL(/solar-system\/$/);
});
