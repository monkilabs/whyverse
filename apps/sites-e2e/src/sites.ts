/** What the browser tests know about the sites: their chapters and their texts, straight from the catalogs. */
import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

export const LOCALES = ['en', 'cs'] as const;
export type Locale = (typeof LOCALES)[number];

export interface Texts {
  title: string;
  stops: Record<string, { name: string }>;
  game: { title: string; check?: string; controls: Record<string, string>; levels: Record<string, { title: string; takeaway: string }> };
}
interface SiteTexts {
  site: { name: string };
  home: Record<string, string>;
  chapters: Record<string, { title: string; question: string }>;
}
interface Shared {
  chapter: Record<string, string>;
  game: Record<string, string>;
  home: Record<string, string>;
  site: Record<string, string>;
}

const read = (path: string): unknown => JSON.parse(readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8'));
export const siteTexts = (site: string, locale: Locale) => read(`apps/${site}/src/content/${locale}.json`) as SiteTexts;
export const chapterTexts = (site: string, chapter: string, locale: Locale) => read(`apps/${site}/src/units/${chapter}/content/${locale}.json`) as Texts;
export const sharedTexts = (locale: Locale) => read(`packages/story/content/${locale}.json`) as Shared;

/** Each site with its chapters, in their order. */
export const SITES = ['universe', 'matter', 'quantum'].map((site) => ({ site, chapters: Object.keys(siteTexts(site, 'en').chapters).map((id) => ({ id })) }));

export const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Collects what must not happen while a page is open. Call it before going there. */
export function watch(page: Page) {
  const outside: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (/^(https?|wss?):$/.test(protocol) && hostname !== 'localhost') outside.push(request.url());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${message.text()} ${message.location().url}`);
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  return { outside, errors };
}

/** How far the page is scrolled: on a touch screen it is the part below the header that scrolls. */
export const scrolled = (page: Page) =>
  page.evaluate(() => {
    const part = document.querySelector('.site-scroll, .scroll');
    return Math.round(part && getComputedStyle(part).overflowY === 'auto' ? part.scrollTop : scrollY);
  });

/** Waits until the page has come to rest, and says where that is. */
export async function atRest(page: Page): Promise<number> {
  let last = -1;
  await expect.poll(async () => {
    const before = last;
    last = await scrolled(page);
    return last === before;
  }, { intervals: [150] }).toBe(true);
  return last;
}

/** Moves the page at once: to a share of its whole way, or to a place in pixels. */
export const scrollPage = (page: Page, to: { share: number } | { top: number }) =>
  page.evaluate((place) => {
    const part = document.querySelector('.site-scroll, .scroll');
    const own = part && getComputedStyle(part).overflowY === 'auto' ? part : document.scrollingElement!;
    own.scrollTo({ top: 'top' in place ? place.top : (own.scrollHeight - own.clientHeight) * place.share, behavior: 'instant' });
  }, to);

/** Nothing may stick out of the page sideways. */
export async function expectNoSideways(page: Page) {
  const [content, window_] = await page.evaluate(() => [Math.max(document.documentElement.scrollWidth, document.querySelector('.site-scroll, .scroll')?.scrollWidth ?? 0), document.documentElement.clientWidth]);
  expect(content).toBeLessThanOrEqual(window_ ?? 0);
}

/** Lines of text that run out of the window on either side, wherever they are on the page. */
export async function cutWords(page: Page) {
  // Words on their way in or out don't count, so everything stands still first.
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; } .stop *, .opening * { translate: none !important; }' });
  return page.locator('h1, h2, .tagline, .piece, dd, .minigame p').evaluateAll((all) =>
    all.flatMap((element) => {
      const words = document.createRange();
      words.selectNodeContents(element);
      return Array.from(words.getClientRects()).some(({ left, right, width }) => width > 1 && (left < -1 || right > document.documentElement.clientWidth + 1)) ? [element.textContent] : [];
    }),
  );
}
