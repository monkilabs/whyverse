// Acceptance tests for universe.exoplanets. They prove what SPEC.md promises, through the
// unit's public interface (../src, ../story and ../contract), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID of the
// requirement it proves.
import * as fc from 'fast-check';
import { checkChapter } from '@story/testing/chapter';
import { headingsOnPage, levelsOnPage, openChapter, playToWin } from '../../../testing';
import type { HunterLevel, Planet } from '../contract';
import View from '../src';
import { LEVELS, brightness, judge, measure } from '../src/hunter';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const IDS = ['big', 'rhythm', 'both', 'earth'] as const;
const hiddenIn = (level: string) => (LEVELS as Readonly<Record<string, HunterLevel>>)[level]!;

/** The share of the star's disc behind a planet: the Sun is 109 Earths wide. */
const covered = (size: number, star: number) => (size / (109 * star)) ** 2;

/** The star's light at 4,000 moments of one trip. */
const oneTrip = (planet: Planet, star: number) =>
  Array.from({ length: 4000 }, (_, index) => brightness(planet, star, (index / 4000) * planet.orbit));

const planets = fc.record({ size: fc.double({ min: 0.5, max: 15, noNaN: true }), orbit: fc.double({ min: 1, max: 12, noNaN: true }) });
const stars = fc.double({ min: 0.15, max: 2, noNaN: true });
const days = fc.double({ min: 0, max: 20, noNaN: true });

test.each(['en', 'cs'] as const)('EXO-1 goes from the crowd to what comes next (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  const inOrder = [stops.crowd, stops.shadow, stops.seven, stops.air, stops.rogue, stops.next];
  expect(headingsOnPage()).toEqual([...inOrder.map(({ name }) => name), game.title]);
});

test('EXO-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('EXO-3 the minigame has these four levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(IDS.map((level) => en.game.levels[level].title));
});

test.each(IDS)('EXO-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { size, orbit } = hiddenIn(level);
  const { untouched, set } = await playToWin(level, en.game, judge, { hidden: { size, orbit } });
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

describe('the light of a star', () => {
  test.each([
    ['a Jupiter before the Sun', { size: 11, orbit: 4 }, 1],
    ['an Earth before the Sun', { size: 1, orbit: 10 }, 1],
    ['an Earth before a small star', { size: 1, orbit: 6 }, 0.12],
  ])('EXO-4 dims by the covered share of the disc, and is full the rest of the time: %s', (_case, planet, star) => {
    const light = oneTrip(planet, star);
    expect((1 - Math.min(...light)) / covered(planet.size, star)).toBeCloseTo(1, 3);
    // Most of a trip the planet is beside its star or behind it.
    expect(light.filter((share) => share === 1).length).toBeGreaterThan(light.length / 2);
  });

  test('EXO-5 dips once in each trip, and again after every trip', async () => {
    await fc.assert(
      fc.property(planets, stars, days, fc.integer({ min: 1, max: 5 }), (planet, star, day, trips) => {
        const light = oneTrip(planet, star);
        const dips = light.filter((share, index) => share < 1 && light.at(index - 1) === 1);
        expect(dips).toHaveLength(1);
        // Beside the edge of a dip, a rounding error of the day may decide.
        fc.pre([-1e-6, 1e-6].every((bit) => brightness(planet, star, day + bit) === brightness(planet, star, day)));
        expect(brightness(planet, star, day + trips * planet.orbit)).toBeCloseTo(brightness(planet, star, day), 9);
      }),
    );
  });

  test('EXO-A1 is never more than without a planet, and never less than the covered share says', async () => {
    await fc.assert(
      fc.property(planets, stars, days, (planet, star, day) => {
        const light = brightness(planet, star, day);
        expect(light).toBeLessThanOrEqual(1);
        expect(light).toBeGreaterThanOrEqual(1 - covered(planet.size, star) - 1e-12);
      }),
    );
  });

  test('EXO-A2 a larger planet never makes a shallower dip', async () => {
    await fc.assert(
      fc.property(planets, stars, fc.double({ min: 0.5, max: 15, noNaN: true }), ({ size, orbit }, star, other) => {
        const deepest = (planet: number) => Math.min(...oneTrip({ size: planet, orbit }, star));
        expect(deepest(Math.max(size, other))).toBeLessThanOrEqual(deepest(Math.min(size, other)));
      }),
    );
  });
});

describe('the measured dots', () => {
  test.each(IDS)('EXO-6 of level %s are the same on every visit', (level) => {
    const first = measure(level);
    expect(measure(level)).toEqual(first);
    // Another visit loads the page anew.
    jest.isolateModules(() => {
      const again = require('../src/hunter') as { measure: typeof measure };
      expect(again.measure(level)).toEqual(first);
    });
  });

  test.each(IDS)('EXO-6 of level %s lie around the light curve of the hidden planet', (level) => {
    const { size, orbit, star, wobble } = hiddenIn(level);
    const dots = measure(level);
    const depth = covered(size, star);
    const off = dots.map(({ day, light }) => (light - brightness({ size, orbit }, star, day)) / depth);
    expect(Math.max(...off.map(Math.abs))).toBeLessThanOrEqual(wobble + 1e-6);
    // Around it: neither above nor below on the whole.
    expect(Math.abs(off.reduce((sum, each) => sum + each, 0) / off.length)).toBeLessThanOrEqual(wobble / 5 + 1e-6);

    expect(dots.length).toBeGreaterThan(20);
    for (const { day } of dots) expect(day >= 0 && day <= 20).toBe(true);
    // The dips have to be in there, or nobody could find the planet.
    expect(dots.filter(({ light }) => light < 1 - depth / 2).length).toBeGreaterThan(1);
  });
});

describe('the verdicts', () => {
  test.each(IDS)('EXO-7 level %s wants the time within 2.5% and the size between 12% too small and 13% too large', (level) => {
    const { size, orbit } = hiddenIn(level);
    const verdict = (bySize: number, byOrbit: number) => judge(level, { size: size * bySize, orbit: orbit * byOrbit });
    for (const bySize of [0.881, 1, 1.129]) for (const byOrbit of [0.9751, 1, 1.0249]) expect(verdict(bySize, byOrbit)).toBe('won');
    expect(verdict(0.879, 1)).toBe('small');
    expect(verdict(1.131, 1)).toBe('large');
    // Dips that come too often belong to a trip that is too short.
    for (const bySize of [0.5, 1, 1.5]) {
      expect(verdict(bySize, 0.9749)).toBe('quick');
      expect(verdict(bySize, 1.0251)).toBe('slow');
    }
  });

  test('EXO-7 a wrong time comes before a wrong size, wherever the dials stand', async () => {
    const setting = fc.record({ size: fc.double({ min: 0.5, max: 15, noNaN: true }), orbit: fc.double({ min: 1, max: 12, noNaN: true }) });
    await fc.assert(
      fc.property(fc.constantFrom(...IDS), setting, (level, mine) => {
        const hidden = hiddenIn(level);
        const [bySize, byOrbit] = [mine.size / hidden.size, mine.orbit / hidden.orbit];
        fc.pre([0.975, 1.025].every((edge) => Math.abs(byOrbit - edge) > 1e-4));
        fc.pre([0.88, 1.13].every((edge) => Math.abs(bySize - edge) > 1e-4));
        const size = bySize < 0.88 ? 'small' : bySize > 1.13 ? 'large' : 'won';
        expect(judge(level, { ...mine })).toBe(byOrbit < 0.975 ? 'quick' : byOrbit > 1.025 ? 'slow' : size);
      }),
      { numRuns: 1000 },
    );
  });

  test('EXO-8 the last level hides a planet within a tenth of the size of Earth, around a star less than half as wide as the Sun', () => {
    const { size, star } = hiddenIn('earth');
    expect(Math.abs(size - 1)).toBeLessThanOrEqual(0.1);
    expect(star).toBeLessThan(0.5);
  });
});
