// Acceptance tests for universe.home. They prove what SPEC.md promises, through the
// unit's public interface (HomePage, CHAPTERS and the texts), and they outlive the code:
// write them from the spec, without reading home.tsx. Each title starts with the ID
// of the requirement it proves.
import '@testing-library/jest-dom';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTranslator } from 'next-intl';
import { createProgress } from '@learning';
import { routing } from '@story/routing';
import { installBrowser, messagesOf, renderInFrame, SHARED } from '@story/testing';
import csShared from '@story/content/cs.json';
import enShared from '@story/content/en.json';
import { CHAPTERS } from '../chapters';
import { HomePage } from '../home';
import cs from '../content/cs.json';
import en from '../content/en.json';

const SITE = 'universe';
/** The journey, as SPEC.md tells it. */
const JOURNEY: [keyof typeof en.chapters, RegExp][] = [
  ['solar-system', /solar system/i],
  ['stars', /types of stars/i],
  ['exoplanets', /exoplanets/i],
  ['black-holes', /black holes/i],
  ['galaxies', /galaxies/i],
  ['gravitational-waves', /gravitational waves/i],
  ['neutrinos', /neutrinos/i],
  ['matter', /what the universe is made of/i],
  ['big-bang', /big bang/i],
  ['how-we-know', /how we know/i],
];

const TEXTS = { en, cs };
const LABELS = { en: enShared.home, cs: csShared.home };
type Locale = keyof typeof TEXTS;
const LOCALES = Object.keys(TEXTS) as Locale[];

/** The visitor's progress, as the minigames of this site write it down. */
const visitor = () => createProgress(SITE, window.localStorage);

function openHome(locale: Locale = 'en') {
  installBrowser();
  renderInFrame(<HomePage stops={stopsIn(locale)} />, CHAPTERS, locale, messagesOf(locale, TEXTS[locale]));
  return userEvent.setup();
}

/** A text as testing-library reads it from the page: Czech has hard spaces after its one-letter words. */
const read = (text: string) => text.replace(/\s+/g, ' ');
const chapterItems = () => within(screen.getByRole('region', { name: enShared.home.chapters })).getAllByRole('listitem');
const starsOf = (item: HTMLElement) => /\d+ stars? of \d+/.exec(item.textContent ?? '')?.[0];
const clearButton = () => screen.queryByRole('button', { name: LABELS.en.clear });

interface Catalog { [key: string]: string | Catalog }
/** What a chapter says, and with it which stops and levels it has. */
const chapterTexts = (id: string, locale: Locale = 'en') =>
  JSON.parse(readFileSync(join(__dirname, '..', 'units', id, 'content', `${locale}.json`), 'utf8')) as {
    stops: Record<string, { name: string }>; game: { levels?: Catalog }; slingshot?: { level: Catalog };
  };
/** The slingshot, the minigame of the solar system, is a unit of its own and has its own texts. */
const levelsOf = (id: string) => {
  const { game, slingshot } = chapterTexts(id);
  return Object.keys(slingshot?.level ?? game.levels ?? {});
};
/** The names of all stops, as the page gets them from the texts of the chapters. */
const stopsIn = (locale: Locale) =>
  Object.fromEntries(CHAPTERS.map(({ id }) => [id, Object.entries(chapterTexts(id, locale).stops).map(([stop, { name }]) => ({ id: stop, name }))]));
const leaves = (texts: Catalog, path = ''): [string, string][] =>
  Object.entries(texts).flatMap(([key, value]) => (typeof value === 'string' ? [[path + key, value]] : leaves(value, `${path}${key}.`)));

beforeEach(() => window.localStorage.clear());

describe('universe.home', () => {
  test.each(LOCALES)('HOME-1 shows all chapters in the order of the journey, each with title, question and link (%s)', (locale) => {
    openHome(locale);
    const items = within(screen.getByRole('region', { name: LABELS[locale].chapters })).getAllByRole('listitem');
    expect(items).toHaveLength(JOURNEY.length);
    JOURNEY.forEach(([id], index) => {
      const { title, question } = TEXTS[locale].chapters[id];
      const item = within(items[index]);
      expect(item.getByRole('heading', { name: title })).toBeVisible();
      expect(item.getByText(read(question))).toBeVisible();
      expect(item.getByRole('link', { name: title })).toHaveAttribute('href', `/${locale}/${id}`);
    });
  });

  test.each(LOCALES)('HOME-1 each chapter names its stops in their order, and each name leads to its stop (%s)', (locale) => {
    openHome(locale);
    const items = within(screen.getByRole('region', { name: LABELS[locale].chapters })).getAllByRole('listitem');
    JOURNEY.forEach(([id], index) => {
      const links = within(items[index]).getAllByRole('link').slice(1);
      expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual(stopsIn(locale)[id].map((stop) => [stop.name, `/${locale}/${id}#${stop.id}`]));
    });
  });

  test('HOME-1 the chapters are the ones of the spec', () => {
    expect(CHAPTERS.map(({ id }) => id)).toEqual(JOURNEY.map(([id]) => id));
    for (const [id, title] of JOURNEY) expect(en.chapters[id].title).toMatch(title);
  });

  test('HOME-1 the picture of a chapter is one of its stops', () => {
    for (const { id, cover } of CHAPTERS) expect([id, Object.keys(chapterTexts(id).stops)]).toEqual([id, expect.arrayContaining([cover])]);
  });

  test.each(LOCALES)('HOME-2 the large button leads to the first chapter (%s)', (locale) => {
    openHome(locale);
    expect(screen.getByRole('link', { name: TEXTS[locale].home.start })).toHaveAttribute('href', `/${locale}/${JOURNEY[0][0]}`);
  });

  test('HOME-3 the levels that the page counts are the levels that the minigame has', () => {
    const sorted = (id: string, levels: readonly string[]) => ({ id, levels: [...levels].sort() });
    for (const { id, levels } of CHAPTERS) expect(sorted(id, levels)).toEqual(sorted(id, levelsOf(id)));
  });

  test('HOME-3 a chapter that the visitor has played shows its stars out of all it has, the others show none', () => {
    const [first, second, third] = CHAPTERS;
    first.levels.forEach((level) => visitor().record({ chapter: first.id, level }, 3));
    visitor().record({ chapter: third.id, level: third.levels[0] }, 1);
    visitor().record({ chapter: third.id, level: third.levels[1] }, 2);
    visitor().record({ chapter: second.id, level: 'a level that is long gone' }, 3);
    openHome();
    expect(chapterItems().map(starsOf)).toEqual(CHAPTERS.map(({ id, levels }) => {
      const total = levels.length * 3;
      if (id === first.id) return `${total} stars of ${total}`;
      return id === third.id ? `3 stars of ${total}` : undefined;
    }));
  });

  test.each(LOCALES)('HOME-3 says the stars in the language of the page (%s)', (locale) => {
    const [{ id, levels }] = CHAPTERS;
    visitor().record({ chapter: id, level: levels[0] }, 2);
    openHome(locale);
    const say = createTranslator({ locale, messages: { home: LABELS[locale] }, namespace: 'home' });
    expect(document.body).toHaveTextContent(read(say('stars', { stars: 2, total: levels.length * 3 })));
  });

  test('HOME-4 without progress there is nothing to clear', () => {
    openHome();
    expect(clearButton()).not.toBeInTheDocument();
  });

  test('HOME-4 clears the progress of this site after asking once more', async () => {
    const [{ id, levels }] = CHAPTERS;
    const moon = { chapter: id, level: levels[0] };
    visitor().record(moon, 2);
    createProgress('another-site', window.localStorage).record(moon, 1);
    const user = openHome();
    await user.click(clearButton() as HTMLElement);
    expect(screen.getByText(LABELS.en.clearQuestion)).toBeVisible();
    expect(visitor().starsFor(moon)).toBe(2);
    expect(starsOf(chapterItems()[0])).toBeDefined();

    await user.click(screen.getByRole('button', { name: LABELS.en.clearYes }));
    expect(visitor().starsFor(moon)).toBe(0);
    expect(chapterItems().map(starsOf).filter(Boolean)).toEqual([]);
    expect(clearButton()).not.toBeInTheDocument();
    expect(createProgress('another-site', window.localStorage).starsFor(moon)).toBe(1);
  });

  test('HOME-4 keeps the progress when the visitor changes their mind, and asks again the next time', async () => {
    const [{ id, levels }] = CHAPTERS;
    visitor().record({ chapter: id, level: levels[0] }, 2);
    const user = openHome();
    for (let time = 0; time < 2; time += 1) {
      await user.click(clearButton() as HTMLElement);
      expect(screen.getByText(LABELS.en.clearQuestion)).toBeVisible();
      await user.click(screen.getByRole('button', { name: LABELS.en.clearNo }));
      expect(screen.queryByText(LABELS.en.clearQuestion)).not.toBeInTheDocument();
      expect(starsOf(chapterItems()[0])).toBeDefined();
    }
    expect(visitor().finishedLevels(id)).toBe(1);
  });

  test.each(LOCALES)('HOME-5 says that nothing is sent anywhere, and who made the pictures (%s)', (locale) => {
    openHome(locale);
    expect(screen.getByText(read(LABELS[locale].privacy))).toBeVisible();
    const credits = screen.getByText(read(TEXTS[locale].home.credits));
    expect(credits).toBeVisible();
    expect(credits).toHaveTextContent(/Solar System Scope.*CC BY 4\.0/);
  });

  test.each(LOCALES)('HOME-6 leads to Matter and to Quantum world (%s)', (locale) => {
    openHome(locale);
    expect(Object.entries(en.home.other).map(([path, { title }]) => [path, title])).toEqual([['matter', 'Matter'], ['quantum', 'Quantum world']]);
    for (const [path, { title }] of Object.entries(TEXTS[locale].home.other)) {
      // At the end of the page, and once more in the footer.
      const ways = screen.getAllByRole('link', { name: title });
      expect(ways.map((link) => link.getAttribute('href'))).toEqual([`/${path}/${locale}/`, `/${path}/${locale}/`]);
    }
  });

  test('HOME-7 every text exists in every language of the site', () => {
    expect([...LOCALES].sort()).toEqual([...routing.locales].sort());
    const keys = (texts: Catalog) => leaves(texts).map(([key]) => key).sort();
    for (const catalogs of [TEXTS, SHARED]) {
      expect(keys(catalogs.cs as Catalog)).toEqual(keys(catalogs.en as Catalog));
      for (const locale of LOCALES) expect(leaves(catalogs[locale] as Catalog).filter(([, text]) => !text.trim())).toEqual([]);
    }
  });
});
