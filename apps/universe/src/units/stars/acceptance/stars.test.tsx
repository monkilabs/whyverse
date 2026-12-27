// Acceptance tests for universe.stars. They prove what SPEC.md promises, through the unit's
// public interface (../src, ../story and ../contract), and they outlive the code: write them
// from the spec, without reading src/. Each title starts with the ID of the requirement it
// proves.
import * as fc from 'fast-check';
import { checkChapter, openLevel } from '@story/testing/chapter';
import { headingsOnPage, levelsOnPage, openChapter, playToWin } from '../../../testing';
import View from '../src';
import { MASSES, judge, starOf } from '../src/maker';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const LEVELS = ['old', 'blue', 'pulsar', 'hole'] as const;
const heaviest = Math.max(...MASSES);

/** Any mass between the lightest and the heaviest star on offer. */
const anyMass = fc.double({ min: Math.min(...MASSES), max: heaviest, noNaN: true });

/** How much more red than blue there is in a colour, from -255 to 255. */
function redness(colour: string): number {
  const probe = document.createElement('i');
  probe.style.color = colour;
  const [red, , blue] = (getComputedStyle(probe).color.match(/[\d.]+/g) ?? []).map(Number);
  return red! - blue!;
}

test.each(['en', 'cs'] as const)('STAR-1 goes from the cradle to the neutron stars (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  const inOrder = [stops.cradle, stops.colours, stops.dwarf, stops.giant, stops.nova, stops.neutron];
  expect(headingsOnPage()).toEqual([...inOrder.map(({ name }) => name), game.title]);
});

test('STAR-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('STAR-3 the minigame has these four levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(LEVELS.map((level) => en.game.levels[level].title));
});

test.each(LEVELS)('STAR-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { untouched, set } = await playToWin(level, en.game, judge, { lists: { mass: MASSES } });
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

test('STAR-10 what became of the star is said only after a check', async () => {
  openChapter(View, TEXTS);
  const play = await openLevel(en.game, 'old');
  const said = () => `${play.picture().getAttribute('aria-label')} ${play.words().join(' ')}`;
  expect(said()).not.toMatch(/°C|year/);
  await play.verdict();
  expect(said()).toMatch(/°C/);
  expect(said()).toMatch(/year/);
  play.set('mass', 2);
  expect(said()).not.toMatch(/°C|year/);
});

describe('what a mass decides', () => {
  test('STAR-4 a star like the Sun has about 5,500 °C and lives about 10 billion years', () => {
    const sun = starOf(1);
    expect(Math.abs(sun.heat - 5_500)).toBeLessThan(200);
    expect(Math.abs(sun.life / 10_000 - 1)).toBeLessThan(0.05);
  });

  test('STAR-4 each lighter star on offer is cooler, not bluer, and lives longer', () => {
    expect([...MASSES]).toEqual([...MASSES].sort((a, b) => a - b));
    MASSES.slice(1).forEach((mass, index) => {
      const [light, heavy] = [starOf(MASSES[index]!), starOf(mass)];
      expect(light.heat).toBeLessThan(heavy.heat);
      expect(light.life).toBeGreaterThan(heavy.life);
      expect(redness(light.colour)).toBeGreaterThanOrEqual(redness(heavy.colour));
    });
    // Red below the Sun, blue at the heavy end.
    expect(redness(starOf(MASSES[0]).colour)).toBeGreaterThan(redness(starOf(1).colour));
    expect(redness(starOf(heaviest).colour)).toBeLessThan(0);
  });

  test.each([
    [0.1, 'white'], [1, 'white'], [7.99, 'white'],
    [8, 'neutron'], [15, 'neutron'], [20, 'neutron'],
    [20.01, 'hole'], [60, 'hole'],
  ])('STAR-5 a star of %f Suns ends as: %s', (mass, end) => {
    expect(starOf(mass).end).toBe(end);
  });

  test('STAR-5 the offer has stars for all three ends', () => {
    expect(new Set(MASSES.map((mass) => starOf(mass).end))).toEqual(new Set(['white', 'neutron', 'hole']));
  });

  test('STAR-A1 of two stars, the heavier one is never cooler, never lives longer and is never smaller', async () => {
    await fc.assert(
      fc.property(anyMass, anyMass, (one, other) => {
        const [light, heavy] = [starOf(Math.min(one, other)), starOf(Math.max(one, other))];
        expect(heavy.heat).toBeGreaterThanOrEqual(light.heat);
        expect(heavy.life).toBeLessThanOrEqual(light.life);
        expect(heavy.size).toBeGreaterThanOrEqual(light.size);
      }),
    );
  });
});

describe('the verdicts', () => {
  /** Judges every star on offer and many between them against what the spec says about it. */
  const everyStar = async (level: string, expected: (star: ReturnType<typeof starOf>) => string) => {
    const verdict = (mass: number) => judge(level, { mass });
    expect(MASSES.map(verdict)).toEqual(MASSES.map((mass) => expected(starOf(mass))));
    await fc.assert(fc.property(anyMass, (mass) => expect(verdict(mass)).toBe(expected(starOf(mass)))));
    return new Set(MASSES.map(verdict));
  };

  test('STAR-6 old: longer than 100 billion years, or the hint is short', async () => {
    expect(await everyStar('old', ({ life }) => (life > 100_000 ? 'won' : 'short'))).toEqual(new Set(['won', 'short']));
  });

  test('STAR-7 blue: hot enough for long enough, or too cool, or gone too soon', async () => {
    const seen = await everyStar('blue', ({ heat, life }) => (heat <= 10_000 ? 'cool' : life >= 100 ? 'won' : 'short'));
    expect(seen).toEqual(new Set(['cool', 'won', 'short']));
  });

  test('STAR-8 pulsar: a neutron star, or too light, or too heavy', async () => {
    const seen = await everyStar('pulsar', ({ end }) => ({ white: 'light', neutron: 'won', hole: 'heavy' })[end]);
    expect(seen).toEqual(new Set(['light', 'won', 'heavy']));
  });

  test('STAR-9 hole: a black hole, or the hint says what it became', async () => {
    const seen = await everyStar('hole', ({ end }) => ({ white: 'light', neutron: 'neutron', hole: 'won' })[end]);
    expect(seen).toEqual(new Set(['light', 'neutron', 'won']));
  });
});
