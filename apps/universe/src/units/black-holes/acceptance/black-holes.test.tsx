// Acceptance tests for universe.black-holes. They prove what SPEC.md promises, through the
// unit's public interface (../src, ../story and ../contract), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID of the
// requirement it proves.
import * as fc from 'fast-check';
import { checkChapter } from '@story/testing/chapter';
import { headingsOnPage, levelsOnPage, openChapter, playToWin } from '../../../testing';
import type { Targets } from '../contract';
import View from '../src';
import { TARGETS, judge, traceRay } from '../src/ray';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
/** How far each level wants the light turned, and how exactly, in degrees. */
const WANTED = { nudge: [24, 3], corner: [90, 8], back: [180, 20], edge: [270, 45] } as const;
const LEVELS = ['nudge', 'corner', 'back', 'edge'] as const;

/** Closer than this, light falls in: half of the square root of 27. */
const CRITICAL = Math.sqrt(27) / 2;
const degrees = (radians: number) => (radians * 180) / Math.PI;
const outside = fc.double({ min: CRITICAL + 0.002, max: 40, noNaN: true });

/** The aim that turns light by so much, found by halving: the closer, the more. */
function aimFor(bend: number): number {
  let [near, far] = [CRITICAL, 40];
  for (let i = 0; i < 40; i += 1) {
    const middle = (near + far) / 2;
    if ((traceRay(middle).bend ?? Infinity) > bend) near = middle;
    else far = middle;
  }
  return far;
}

/** How far a path turns from its first piece to its last, counting whole rounds. */
function turnOf(path: readonly { x: number; y: number }[]): number {
  const headings = path.slice(1).map(({ x, y }, index) => Math.atan2(y - path[index]!.y, x - path[index]!.x));
  const turns = headings.slice(1).map((heading, index) => {
    const turn = heading - headings[index]!;
    return Math.atan2(Math.sin(turn), Math.cos(turn));
  });
  return Math.abs(degrees(turns.reduce((sum, turn) => sum + turn, 0)));
}

test.each(['en', 'cs'] as const)('HOLE-1 goes from the hole to the sleepers (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  const inOrder = [stops.hole, stops.fall, stops.calm, stops.heart, stops.photo, stops.asleep];
  expect(headingsOnPage()).toEqual([...inOrder.map(({ name }) => name), game.title]);
});

test('HOLE-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('HOLE-3 the minigame has these four levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(LEVELS.map((level) => en.game.levels[level].title));
});

test.each(LEVELS)('HOLE-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { untouched, set } = await playToWin(level, en.game, judge);
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

describe('the ray', () => {
  test("HOLE-4 aimed 40 radii beside the hole or more, bends as Einstein's formula says", async () => {
    const offBy = (aim: number) => Math.abs(traceRay(aim).bend! / degrees(2 / aim) - 1);
    for (const aim of [40, 60, 100, 1000]) expect(offBy(aim)).toBeLessThanOrEqual(0.05);
    await fc.assert(fc.property(fc.double({ min: 40, max: 1000, noNaN: true }), (aim) => expect(offBy(aim)).toBeLessThanOrEqual(0.05)));
  });

  test('HOLE-5 falls in when aimed closer than 2.598 radii, and comes back when aimed further out', async () => {
    for (const aim of [0.1, 1, 2, 2.5, 2.59, 2.597]) expect(traceRay(aim).bend).toBeNull();
    for (const aim of [2.599, 2.6, 2.7, 3, 8, 40]) expect(traceRay(aim).bend).toEqual(expect.any(Number));
    await fc.assert(fc.property(fc.double({ min: 0.05, max: CRITICAL - 0.001, noNaN: true }), (aim) => expect(traceRay(aim).bend).toBeNull()));
    await fc.assert(fc.property(outside, (aim) => expect(traceRay(aim).bend).not.toBeNull()));
  });

  test('HOLE-6 counts whole rounds: light that goes around the hole is turned by more than 180 degrees', () => {
    expect(traceRay(2.6).bend).toBeGreaterThan(180);
    // Measured on the path itself. It starts and ends where the hole still pulls a little.
    for (const aim of [2.6, 2.62, 2.7, 3, 4]) {
      const { path, bend } = traceRay(aim);
      expect(Math.abs(bend! - turnOf(path))).toBeLessThan(10);
    }
  });

  test('HOLE-A1 bends more the closer it passes', async () => {
    await fc.assert(
      fc.property(outside, outside, (one, other) => {
        fc.pre(Math.abs(one - other) > 0.01);
        expect(traceRay(Math.min(one, other)).bend!).toBeGreaterThan(traceRay(Math.max(one, other)).bend!);
      }),
    );
  });

  test('HOLE-A2 takes the same path for the same aim', async () => {
    await fc.assert(fc.property(fc.double({ min: 0.1, max: 40, noNaN: true }), (aim) => expect(traceRay(aim)).toEqual(traceRay(aim))), { numRuns: 30 });
  });
});

describe('the verdicts', () => {
  test('HOLE-7 the levels ask for these turns', () => {
    const wanted: Targets = Object.fromEntries(LEVELS.map((level) => [level, { bend: WANTED[level][0], within: WANTED[level][1] }]));
    expect(TARGETS).toEqual(wanted);
  });

  test.each(LEVELS)('HOLE-7 HOLE-8 level %s is won around its turn, and says which way a miss went', (level) => {
    const [turn, within] = WANTED[level];
    const verdict = (bend: number) => judge(level, { aim: aimFor(bend) });
    for (const bend of [turn, turn - within * 0.9, turn + within * 0.9]) expect(verdict(bend)).toBe('won');
    expect(verdict(turn - within * 1.1)).toBe('little');
    expect(verdict(turn + within * 1.1)).toBe('much');
  });

  test('HOLE-8 light that fell in is a hint of its own, in every level', () => {
    for (const level of LEVELS) for (const aim of [0.5, 2, 2.5]) expect(judge(level, { aim })).toBe('fell');
  });
});
