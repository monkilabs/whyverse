// Acceptance tests for universe.matter. They prove what SPEC.md promises, through the unit's
// public interface (../src, ../story and ../contract), and they outlive the code: write them
// from the spec, without reading src/. Each title starts with the ID of the requirement it
// proves.
import { within } from '@testing-library/react';
import * as fc from 'fast-check';
import { checkChapter } from '@story/testing/chapter';
import { checkIt, headingsOnPage, levelsOnPage, openChapter, openLevel, playToWin } from '../../../testing';
import type { CurveLevel, Mix } from '../contract';
import View from '../src';
import { LEVELS, judge, speedAt } from '../src/curve';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const IDS = ['naive', 'flat', 'dwarf', 'bright'] as const;
const hiddenIn = (level: string) => (LEVELS as Readonly<Record<string, CurveLevel>>)[level]!;

const share = fc.double({ min: 0, max: 100, noNaN: true });
const mixes = fc.record({ stars: share, dark: share });

/** How a mix compares with the hidden one at a distance: 1.05 is five percent too fast. */
const compared = (level: string, mix: Mix, out: number) => speedAt(mix, out) / speedAt(hiddenIn(level), out);

test.each(['en', 'cs'] as const)('DARK-1 goes from the shares to the doubts (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  const inOrder = [stops.share, stops.dark, stops.web, stops.push, stops.doubt];
  expect(headingsOnPage()).toEqual([...inOrder.map(({ name }) => name), game.title]);
});

test('DARK-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('DARK-3 the minigame has these four levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(IDS.map((level) => en.game.levels[level].title));
});

test.each(IDS)('DARK-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { stars, dark } = hiddenIn(level);
  const { untouched, set } = await playToWin(level, en.game, judge, { hidden: { stars, dark } });
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

describe('how fast stars go around', () => {
  test('DARK-4 without dark matter, the ones far out are slower than the ones halfway', async () => {
    await fc.assert(
      fc.property(fc.double({ min: 1, max: 100, noNaN: true }), (stars) => {
        expect(speedAt({ stars, dark: 0 }, 1)).toBeLessThan(speedAt({ stars, dark: 0 }, 0.5));
      }),
    );
  });

  test('DARK-5 with much dark matter, the speed stays almost level from halfway to the edge', () => {
    const halfway = speedAt(hiddenIn('flat'), 0.5);
    for (let out = 0.5; out <= 1; out += 0.01) {
      expect(Math.abs(speedAt(hiddenIn('flat'), out) / halfway - 1)).toBeLessThan(0.1);
    }
    // The same stars alone slow down by more than that.
    const { stars } = hiddenIn('flat');
    expect(speedAt({ stars, dark: 0 }, 1) / speedAt({ stars, dark: 0 }, 0.5)).toBeLessThan(0.9);
  });

  test('DARK-A1 more stars or more dark matter never make anything go around more slowly', async () => {
    await fc.assert(
      fc.property(mixes, mixes, fc.integer({ min: 0, max: 1000 }).map((step) => step / 1000), (one, other, out) => {
        const less = { stars: Math.min(one.stars, other.stars), dark: Math.min(one.dark, other.dark) };
        const more = { stars: Math.max(one.stars, other.stars), dark: Math.max(one.dark, other.dark) };
        const slowest = speedAt(less, out);
        for (const mix of [more, { ...less, stars: more.stars }, { ...less, dark: more.dark }]) {
          expect(speedAt(mix, out)).toBeGreaterThanOrEqual(slowest - 1e-9);
        }
      }),
    );
  });
});

describe('the verdicts', () => {
  const MIDDLE = 0.12;

  /** What the spec says about a mix, or null where a rounding error may decide. */
  function expected(level: string, mix: Mix): string | null {
    const edge = compared(level, mix, hiddenIn(level).seen) - 1;
    const middle = compared(level, mix, MIDDLE) - 1;
    if (Math.abs(Math.abs(edge) - 0.045) < 1e-6 || Math.abs(Math.abs(middle) - 0.06) < 1e-6) return null;
    const [edgeFits, middleFits] = [Math.abs(edge) < 0.045, Math.abs(middle) < 0.06];
    if (edgeFits && middleFits) return 'won';
    // With the stars alone, a curve is too slow everywhere or too fast everywhere.
    if (level === 'naive') return middle < 0 ? 'inner-more' : 'inner-less';
    if (!edgeFits) return edge < 0 ? 'outer-more' : 'outer-less';
    return middle < 0 ? 'inner-more' : 'inner-less';
  }

  test.each(['flat', 'dwarf', 'bright'])('DARK-6 level %s: the edge comes first, then the part near the middle', (level) => {
    const seen = new Set<string>();
    const wrong: string[] = [];
    for (let stars = 0; stars <= 100; stars += 1) {
      for (let dark = 0; dark <= 100; dark += 1) {
        const [verdict, right] = [judge(level, { stars, dark }), expected(level, { stars, dark })];
        if (right && verdict !== right) wrong.push(`${stars} and ${dark}: ${verdict}, not ${right}`);
        seen.add(verdict);
      }
    }
    expect(wrong).toEqual([]);
    expect(seen).toEqual(new Set(['won', 'outer-more', 'outer-less', 'inner-more', 'inner-less']));
  });

  test('DARK-6 the same holds between the steps of the dials', async () => {
    await fc.assert(
      fc.property(fc.constantFrom('flat', 'dwarf', 'bright'), mixes, (level, mix) => {
        const right = expected(level, mix);
        fc.pre(right !== null);
        expect(judge(level, { ...mix })).toBe(right);
      }),
      { numRuns: 1000 },
    );
  });

  test('DARK-6 level naive has only the stars to change, and only hints about the inner part', async () => {
    openChapter(View, TEXTS);
    const play = await openLevel('naive', en.game);
    expect(within(play.bench).getAllByRole('slider')).toEqual([play.dial(en.game.controls.stars)]);
    const { says } = await checkIt(play);
    expect([en.game.hints['inner-more'], en.game.hints['inner-less']]).toContain(says);

    const stars = Array.from({ length: 1001 }, (_, step) => step / 10).filter((each) => expected('naive', { stars: each, dark: 0 }));
    const verdicts = stars.map((each) => judge('naive', { stars: each, dark: 0 }));
    expect(verdicts).toEqual(stars.map((each) => expected('naive', { stars: each, dark: 0 })));
    expect(new Set(verdicts)).toEqual(new Set(['won', 'inner-more', 'inner-less']));
  });

  test.each(['flat', 'dwarf', 'bright'])("DARK-7 level %s can't be won without dark matter", (level) => {
    for (let stars = 0; stars <= 100; stars += 0.25) expect(judge(level, { stars, dark: 0 })).not.toBe('won');
  });
});
