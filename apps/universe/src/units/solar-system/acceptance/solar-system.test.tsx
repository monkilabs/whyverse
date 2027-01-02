// Acceptance tests for universe.solar-system. They prove what SPEC.md promises, through the
// unit's public interface (../src, ../story and ../contract), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID of the
// requirement it proves.
import '@testing-library/jest-dom';
import { act, fireEvent, screen, within } from '@testing-library/react';
import * as fc from 'fast-check';
import { createTranslator } from 'next-intl';
import { installBrowser, messagesOf, renderInFrame } from '@story/testing';
import { checkChapter } from '@story/testing/chapter';
import { CHAPTERS } from '../../../chapters';
import { HomePage } from '../../../home';
import { headingsOnPage, levelsOnPage, openChapter } from '../../../testing';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import View from '../src';
import { daysToFall, EARTHS_TO_THE_MOON, jumpHeight, MOON, PLANETS } from '../src/planets';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const SITE = { en: siteEn, cs: siteCs };
const LOCALES = ['en', 'cs'] as const;
type Locale = (typeof LOCALES)[number];

const STOPS = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'beyond', 'pull'] as const;

// NASA's Planetary Fact Sheet, and NASA Space Place for the moons (December 2026).
const NASA = [
  { id: 'mercury', diameterKm: 4879, dayHours: 4222.6, yearDays: 88.0, moons: 0, gravity: 3.7, solidGround: true },
  { id: 'venus', diameterKm: 12104, dayHours: 2802.0, yearDays: 224.7, moons: 0, gravity: 8.9, solidGround: true },
  { id: 'earth', diameterKm: 12756, dayHours: 24.0, yearDays: 365.2, moons: 1, gravity: 9.8, solidGround: true },
  { id: 'mars', diameterKm: 6792, dayHours: 24.7, yearDays: 687.0, moons: 2, gravity: 3.7, solidGround: true },
  { id: 'jupiter', diameterKm: 142984, dayHours: 9.9, yearDays: 4331, moons: 115, gravity: 23.1, solidGround: false },
  { id: 'saturn', diameterKm: 120536, dayHours: 10.7, yearDays: 10747, moons: 293, gravity: 9.0, solidGround: false },
  { id: 'uranus', diameterKm: 51118, dayHours: 17.2, yearDays: 30589, moons: 29, gravity: 8.7, solidGround: false },
  { id: 'neptune', diameterKm: 49528, dayHours: 16.1, yearDays: 59800, moons: 16, gravity: 11.0, solidGround: false },
] as const;
type PlanetId = (typeof NASA)[number]['id'];
const everyPlanet = LOCALES.flatMap((locale) => NASA.map((planet) => [planet.id, locale, planet] as const));

/** One space for any white space, as the page shows it. */
const clean = (value: string) => value.replace(/\s+/g, ' ').trim();
/** The text a visitor should read, from the chapter's texts. */
const text = (locale: Locale, key: string, values: Record<string, string | number> = {}) =>
  clean(createTranslator({ locale, messages: TEXTS[locale] })(key as never, values as never) as string);
const regionOf = (name: string) => screen.getByRole('region', { name });
/** Each paragraph and heading at a stop that is in the open: without the answers, the sources and the sheet with more facts. */
function inTheOpen(name: string): string[] {
  const stop = regionOf(name).cloneNode(true) as HTMLElement;
  for (const closed of stop.querySelectorAll('details > :not(summary), [popover]')) closed.remove();
  return [...stop.querySelectorAll('h2, h3, p')].map(({ textContent }) => clean(textContent ?? ''));
}

describe('the journey', () => {
  test.each(LOCALES)('SOL-1 goes from the Sun outwards and beyond, and ends with the pull that holds it all together (%s)', (locale) => {
    openChapter(View, TEXTS, locale);
    const { stops, game } = TEXTS[locale];
    expect(headingsOnPage()).toEqual([...STOPS.map((stop) => stops[stop].name), game.title]);
  });

  test.each(LOCALES)('SOL-4 says that the Sun, the distances and the map of the minigame are not to scale (%s)', (locale) => {
    openChapter(View, TEXTS, locale);
    expect(document.body).toHaveTextContent(text(locale, 'note'));
    expect(document.body).toHaveTextContent(text(locale, 'game.intro'));
    expect(en.note).toMatch(/Sun .*distances/);
    expect(en.game.intro).toMatch(/map .*real space/);
  });

  test.each(LOCALES)('SOL-5 the home page names the source and the licence of the planet maps (%s)', (locale) => {
    installBrowser();
    renderInFrame(<HomePage stops={{}} />, CHAPTERS, locale, messagesOf(locale, SITE[locale]));
    expect(document.body).toHaveTextContent(/Solar System Scope.*CC BY 4\.0/);
  });

  test.each(LOCALES)('SOL-6 ends with the minigame, and a probe that did it for real beside it (%s)', (locale) => {
    openChapter(View, TEXTS, locale);
    const { stops, slingshot, game: words } = TEXTS[locale];
    const game = regionOf(words.title);
    expect(regionOf(stops.pull.name).compareDocumentPosition(game)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(within(game).getByRole('button', { name: slingshot.start })).toBeInTheDocument();
    expect(within(game).getByText(text(locale, 'facts.slingshot-real'))).toBeVisible();
    expect(within(game).getByRole('link', { name: STORY.gameFact.source.title })).toHaveAttribute('href', STORY.gameFact.source.url);
  });

  test('SOL-6 the minigame is Slingshot, with its five flights', () => {
    openChapter(View, TEXTS);
    expect(levelsOnPage()).toEqual(Object.values(en.slingshot.level).map(({ title }) => title));
    expect(levelsOnPage()).toHaveLength(5);
  });

  test('SOL-7 every fact passes the audit, and every text exists in both languages', () => {
    expect(checkChapter(STORY, TEXTS)).toEqual([]);
  });
});

describe('the real distance', () => {
  test('SOL-8 the Moon has the size and the distance that NASA gives, and 29 Earths fit into the gap, with room for half of another', () => {
    expect(MOON).toEqual({ diameterKm: 3475, distanceKm: 384_000 });
    // From the ground of one to the ground of the other.
    const gap = 384_000 - 12_756 / 2 - 3475 / 2;
    expect(EARTHS_TO_THE_MOON).toBeCloseTo(gap / 12_756, 9);
    expect(Math.round(EARTHS_TO_THE_MOON * 2) / 2).toBe(29.5);
  });

  test.each(LOCALES)('SOL-8 the answer about the way to the Moon has the button for it, and the words give both numbers (%s)', (locale) => {
    const shows = STORY.stops.flatMap(({ id, pieces }) => pieces.filter(({ wide }) => wide).map(({ fact, style }) => [id, fact.id, style]));
    expect(shows).toEqual([['earth', 'earth-moon', 'question']]);
    const says = clean(TEXTS[locale].stops.earth.wide.says);
    expect(says).toContain(new Intl.NumberFormat(locale).format(384_000).replace(/\s/g, ' '));
    expect(says).toMatch(/\b29\b/);
  });
});

describe('the pull', () => {
  /** Matches a text that holds all these ideas, in any order. */
  const all = (...ideas: string[]) => new RegExp(`^${ideas.map((idea) => `(?=.*(?:${idea}))`).join('')}`, 'i');
  /** What the words have to say, in each language. How they say it is open. */
  const SAYS = {
    en: {
      squeezed: all('\\bdistances?\\b', '\\bsizes?\\b', 'squeezed|short|smaller'),
      tooStrong: all('planets pull', 'harder|stronger|strongly|weaker|weakly', 'really|reality'),
      circles: all('\\bcircles?\\b', '\\borbits?\\b', 'planets'),
      line: all('\\blines?\\b', '\\bstill\\b|at rest|motionless', 'start|begin', '\\bfall'),
      why: all('^why\\b', 'planets', '\\bfall', '\\bsun\\?$'),
      because: all('(do|are|keeps?|always) fall', 'sideways'),
      speed: all('\\b(where|how|why)\\b', 'speed|fast'),
      born: all('\\bcloud\\b', '(already|from the (start|beginning))[^.]*(turn|spin|rotat)'),
      stop: all('\\bstop\\b', 'planets'),
      fall: all('\\bfall', '\\bsun\\b'),
      earthFalls: /\b65 days\b/,
      neptuneFalls: /\b29 years\b/,
    },
    cs: {
      squeezed: all('vzdálenost', 'velikost', 'stlačen|zkrácen|zmenšen|menší|kratší'),
      tooStrong: all('planety', 'silněji|silnější|slaběji|slabší', 'doopravdy|skutečnosti'),
      circles: all('kruh|kružnic|kroužk', 'dr[áa]h|orbit', 'planet'),
      line: all('č[áa]r', 'nehybně|v klidu|bez hnutí', 'zač', 'pad'),
      why: all('^proč\\s', 'planety', 'nespad|nepad', 'slunce\\?$'),
      because: all('padají', 'do strany|stranou'),
      speed: all('^(kde|odkud|jak|proč)\\s', 'rychl'),
      born: all('mračn|oblak', '\\s(už|od začátku|od počátku)\\s[^.]*(otáč|toč|rotov)'),
      stop: all('zastavit', 'planety'),
      fall: all('pad', 'do slunce'),
      earthFalls: /\b65 dn[íů]/,
      neptuneFalls: /\b29 let\b/,
    },
  };
  const openPull = (locale: Locale) => {
    openChapter(View, TEXTS, locale);
    return inTheOpen(TEXTS[locale].stops.pull.name);
  };
  const sentencesOf = (words: string[]) => words.flatMap((each) => each.split(/(?<=[.?!]) /));

  afterEach(() => {
    jest.useRealTimers();
  });

  test.each(LOCALES)('SOL-4 the words beside the picture say that its distances and the sizes of the planets are squeezed, and that the planets pull too hard in it (%s)', (locale) => {
    const sentences = sentencesOf(openPull(locale));
    expect(sentences).toContainEqual(expect.stringMatching(SAYS[locale].squeezed));
    expect(sentences).toContainEqual(expect.stringMatching(SAYS[locale].tooStrong));
  });

  test.each(LOCALES)('SOL-9 it is the last stop, just before the minigame, and says that a line is the way a still thing would start to fall (%s)', (locale) => {
    const words = openPull(locale);
    expect(headingsOnPage().slice(-2)).toEqual([TEXTS[locale].stops.pull.name, TEXTS[locale].game.title]);
    expect(words).toContainEqual(expect.stringMatching(SAYS[locale].line));
  });

  test.each(LOCALES)('SOL-9 the words say which lines are which: the circles are the orbits of the planets (%s)', (locale) => {
    expect(sentencesOf(openPull(locale))).toContainEqual(expect.stringMatching(SAYS[locale].circles));
  });

  test.each(LOCALES)('SOL-9 explains in the open that the planets do fall into the Sun, but also fly sideways (%s)', (locale) => {
    const words = openPull(locale);
    const title = words.findIndex((each) => SAYS[locale].why.test(each));
    expect(words[title]).toBeDefined();
    expect(words[title + 1]).toMatch(SAYS[locale].because);
  });

  test.each(LOCALES)('SOL-9 a question answers where that speed comes from: the cloud they were born in was already turning (%s)', (locale) => {
    openPull(locale);
    const questions = [...regionOf(TEXTS[locale].stops.pull.name).querySelectorAll('details')]
      .map((each) => ['summary', 'p'].map((part) => clean(each.querySelector(part)?.textContent ?? '')));
    expect(questions).toContainEqual([expect.stringMatching(SAYS[locale].speed), expect.stringMatching(SAYS[locale].born)]);
  });

  test.each(LOCALES)('SOL-10 a press stops the planets, the page says that they fall into the Sun, and later they can be stopped again (%s)', (locale) => {
    jest.useFakeTimers();
    openPull(locale);
    // jsdom has no layout: all stops begin at the top of the window, so the visitor is at the last one.
    const button = screen.getByRole('button', { name: SAYS[locale].stop });
    const said = () => screen.getAllByRole('status').map(({ textContent }) => textContent).join(' ');
    expect(said()).not.toMatch(SAYS[locale].fall);

    fireEvent.click(button);
    expect(said()).toMatch(SAYS[locale].fall);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    act(() => { jest.advanceTimersByTime(60_000); });
    expect(button).not.toHaveAttribute('aria-disabled');
  });

  test.each(LOCALES)('SOL-10 the words say that Earth would really fall for 65 days, and Neptune for 29 years (%s)', (locale) => {
    const sentences = sentencesOf(openPull(locale));
    const { earth, neptune } = TEXTS[locale].stops;
    expect(sentences.filter((each) => each.includes(earth.name))).toContainEqual(expect.stringMatching(SAYS[locale].earthFalls));
    expect(sentences.filter((each) => each.includes(neptune.name))).toContainEqual(expect.stringMatching(SAYS[locale].neptuneFalls));
  });

  const yearOf = (id: PlanetId) => NASA.find((planet) => planet.id === id)!.yearDays;
  /**
   * From Kepler's third law: a planet that stops falls along an orbit as flat as a line, from the distance it had down
   * to the Sun. That orbit is half as long as its own, so one turn on it takes a year × 0.5^1.5, and the fall is half a turn.
   */
  const fallFor = (yearDays: number) => (yearDays * 0.5 ** 1.5) / 2;

  test("SOL-10 daysToFall gives these times for NASA's years", () => {
    expect(Math.round(daysToFall(yearOf('earth')))).toBe(65);
    expect(Math.round(daysToFall(yearOf('neptune')) / 365.25)).toBe(29);
  });

  test('SOL-A2 a planet falls for its year divided by 4 times the square root of 2, and longer the longer its year is', async () => {
    for (const { yearDays } of NASA) expect(daysToFall(yearDays)).toBeCloseTo(fallFor(yearDays), 6);
    const year = fc.double({ min: 0.01, max: 1_000_000, noNaN: true });
    await fc.assert(
      fc.property(year, year, (one, other) => {
        expect(Math.abs((daysToFall(one) * 4 * Math.SQRT2) / one - 1)).toBeLessThan(1e-9);
        fc.pre(Math.abs(one - other) > 1e-6);
        expect(daysToFall(one) > daysToFall(other)).toBe(one > other);
      }),
    );
  });
});

describe('the planets', () => {
  /** What the page says about a planet: each name of a value, and all words of the value. */
  function dataOf(planet: PlanetId, locale: Locale): Record<string, string> {
    const wordsIn = (element: Element) => {
      const words: string[] = [];
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) words.push(walker.currentNode.nodeValue ?? '');
      return clean(words.join(' '));
    };
    const region = within(regionOf(TEXTS[locale].stops[planet].name));
    const values = region.getAllByRole('definition').map(wordsIn);
    return Object.fromEntries(region.getAllByRole('term').map((term, index) => [wordsIn(term), values[index]!]));
  }

  /** Reads "11.9 Earth years": the number, how exactly it is written, and the words after it. */
  function read(shown: string | undefined, locale: Locale) {
    const [, digits = '', words = ''] = /^(\d[\d\s.,]*)(.*)$/.exec(shown ?? '') ?? [];
    const [group, point] = locale === 'cs' ? [/\s/g, ','] : [/[\s,]/g, '.'];
    const plain = digits.trim().replace(group, '').replace(point, 'p');
    // A point in a Czech number, or a comma left over, is no number at all.
    const value = /^\d+(p\d+)?$/.test(plain) ? Number(plain.replace('p', '.')) : NaN;
    return { value, decimals: plain.split('p')[1]?.length ?? 0, words };
  }

  /** The exact number, rounded to the decimals shown, and never by more than a tenth of it. */
  function expectRounded({ value, decimals }: { value: number; decimals: number }, exact: number) {
    const off = Math.abs(value - exact);
    expect(off).toBeLessThanOrEqual(0.5 * 10 ** -decimals + exact * 0.001);
    expect(off).toBeLessThanOrEqual(exact / 10);
  }

  /** Whether these words stand after a number in this text, in any plural form. */
  const isIn = (key: string, name: string, words: string, locale: Locale) =>
    [1, 2, 5, 1.5]
      .map((n) => clean(text(locale, key, { [name]: n }).replace(/^\d[\d\s.,]*/, '')))
      .some((unit) => words === unit || words.startsWith(`${unit} `));

  function expectDuration(shown: string | undefined, exactHours: number, locale: Locale) {
    const reading = read(shown, locale);
    const hours = Object.entries({ hours: 1, days: 24, years: 365.25 * 24 }).find(([key]) => isIn(`data.${key}`, 'n', reading.words, locale))?.[1];
    if (!hours) throw new Error(`"${shown}" is neither hours, days nor years.`);
    expectRounded(reading, exactHours / hours);
  }

  test('SOL-2 PLANETS holds the figures of NASA, outwards from the Sun', () => {
    expect(PLANETS).toEqual(NASA);
  });

  test.each(everyPlanet)('SOL-2 %s shows its width, its day, its year and its moons (%s)', (id, locale, planet) => {
    openChapter(View, TEXTS, locale);
    const { width, day, year, moons } = TEXTS[locale].data;
    const data = dataOf(id, locale);

    const wide = read(data[width], locale);
    if (id === 'earth') {
      expect(isIn('data.widthEarth', 'km', wide.words, locale)).toBe(true);
      expect(Math.abs(wide.value / 12756 - 1)).toBeLessThan(0.01);
    } else {
      expect(isIn('data.widthValue', 'times', wide.words, locale)).toBe(true);
      expectRounded(wide, planet.diameterKm / 12756);
    }
    expectDuration(data[day], planet.dayHours, locale);
    expectDuration(data[year], planet.yearDays * 24, locale);
    expect(read(data[moons], locale).value).toBe(planet.moons);
  });

  test.each(everyPlanet)('SOL-3 %s says how high a jump takes the visitor, or that there is no ground (%s)', (id, locale, planet) => {
    openChapter(View, TEXTS, locale);
    const jump = dataOf(id, locale)[TEXTS[locale].data.jump];
    if (!planet.solidGround) return expect(jump).toBe(text(locale, 'data.noGround'));
    const reading = read(jump, locale);
    expect(isIn('data.jumpValue', 'cm', reading.words, locale)).toBe(true);
    expect(jump).toContain(text(locale, 'data.jumpNote'));
    // 50 cm × 9.8 m/s² is 490, shared by the gravity of each.
    expectRounded(reading, 490 / planet.gravity);
  });

  test('SOL-3 jumpHeight gives centimetres for a gravity', () => {
    expect(jumpHeight(9.8)).toBeCloseTo(50, 6);
    expect(jumpHeight(4.9)).toBeCloseTo(100, 6);
    expect(jumpHeight(3.7)).toBeCloseTo(132.43, 2);
  });

  test('SOL-A1 a jump is higher the weaker the gravity is, and height times gravity is the same everywhere', async () => {
    const gravity = fc.double({ min: 0.01, max: 1000, noNaN: true });
    await fc.assert(
      fc.property(gravity, gravity, (one, other) => {
        expect(Math.abs((jumpHeight(one) * one) / 490 - 1)).toBeLessThan(1e-9);
        fc.pre(Math.abs(one - other) > 1e-6);
        expect(jumpHeight(one) > jumpHeight(other)).toBe(one < other);
      }),
    );
  });
});
