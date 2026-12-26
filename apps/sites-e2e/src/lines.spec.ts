// What stands at an edge stands exactly at it. Runs in Chrome's and in Safari's engine, on a phone and on a desktop.
import { expect, test } from '@playwright/test';
import { scrollPage } from './sites';

/** All of these within a pixel of each other. */
const level = (values: number[]) => Math.max(...values) - Math.min(...values) <= 1;

for (const path of ['universe/en/solar-system/', 'universe/cs/stars/', 'quantum/cs/light/']) {
  test(`CHAP-25 in /${path} the words and links of every stop keep to their lines`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const narrow = (page.viewportSize()?.width ?? 0) < 1200;
    for (const stop of await page.locator('.stop').all()) {
      const id = (await stop.getAttribute('id')) ?? '';
      await stop.evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
      await expect(page.locator('.voyage')).toHaveAttribute('data-stop', id);
      const at = await stop.evaluate((section) => {
        const boxes = (selector: string) => Array.from(section.querySelectorAll(selector)).map((element) => element.getBoundingClientRect()).filter(({ width }) => width > 1);
        const links = boxes('.question > summary, .pin > summary, .more-open, .stop-know > .sources > summary, .onward');
        const lefts = (selector: string) => boxes(selector).map(({ left }) => left);
        return {
          main: lefts('.stop-main .tagline, .stop-main > .piece, .stop-main .question summary'),
          more: lefts('.stop-more > .piece, .stop-more .question summary'),
          links: links.map(({ left }) => left),
          signs: links.map(({ right }) => right),
          arc: lefts('.arc-line, .pin-name'),
          // With the picture's own button, which isn't part of the stop. Nothing at rest is higher or lower than it.
          buttons: [...boxes('.more-open, .onward'), document.querySelector('.toy')?.getBoundingClientRect()].map((box) => box?.bottom ?? 0),
          taller: section.getBoundingClientRect().height > (document.querySelector('.voyage-scene')?.getBoundingClientRect().height ?? 0) + 1,
        };
      });
      if (narrow) {
        expect([id, at, level([...at.main, ...at.more, ...at.links, ...at.arc])]).toEqual([id, at, true]);
        expect([id, at.signs, level(at.signs)]).toEqual([id, at.signs, true]);
      } else {
        expect([id, at.main, level(at.main)]).toEqual([id, at.main, true]);
        if (at.more.length > 0) expect([id, at.more, level(at.more)]).toEqual([id, at.more, true]);
        if (!at.taller) expect([id, at.buttons, level(at.buttons)]).toEqual([id, at.buttons, true]);
      }
    }
  });
}

for (const path of ['', 'universe/en/', 'quantum/cs/light/']) {
  test(`CHAP-25 the end of /${path} keeps to the edges of the page`, async ({ page }) => {
    await page.goto(path);
    await scrollPage(page, { share: 1 });
    const { lefts, rights, firsts } = await page.evaluate(() => {
      const foot = document.querySelector('footer');
      const box = (selector: string) => foot?.querySelector(selector)?.getBoundingClientRect() ?? new DOMRect();
      const row = box('.foot-row');
      return {
        lefts: [row.left, box('.foot-line').left, box('.foot-word').left, box('.foot-row a').left],
        rights: [row.right, box('.foot-word').right, box('.foot-maker svg').right],
        // The first line under every heading: its middle.
        firsts: Array.from(foot?.querySelectorAll('h2 + :is(ol, ul)') ?? []).map((list) => {
          const first = document.createRange();
          first.selectNodeContents(list.querySelector('a span, a, li') ?? list);
          const line = first.getClientRects()[0] ?? new DOMRect();
          return { top: list.parentElement?.getBoundingClientRect().top ?? 0, middle: line.top + line.height / 2 };
        }),
      };
    });
    expect([lefts, level(lefts)]).toEqual([lefts, true]);
    expect([rights, level(rights)]).toEqual([rights, true]);
    for (const top of new Set(firsts.map((first) => first.top))) {
      const middles = firsts.filter((first) => first.top === top).map(({ middle }) => middle);
      expect([middles, Math.max(...middles) - Math.min(...middles) <= 2]).toEqual([middles, true]);
    }
  });
}
