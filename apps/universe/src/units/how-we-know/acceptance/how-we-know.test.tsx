// Acceptance tests for universe.how-we-know. They prove what SPEC.md promises, through the
// unit's public interface (../src, ../story and ../contract), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID of the
// requirement it proves.
import * as fc from 'fast-check';
import { checkChapter } from '@story/testing/chapter';
import { headingsOnPage, levelsOnPage, openChapter, playToWin } from '../../../testing';
import View from '../src';
import { LEVELS, LINES, judge } from '../src/spectrum';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const ELEMENTS = ['hydrogen', 'helium', 'sodium', 'calcium'] as const;
const HIDDEN = {
  common: { element: 'hydrogen', stretch: 0 },
  sun: { element: 'helium', stretch: 0 },
  galaxy: { element: 'hydrogen', stretch: 0.07 },
  both: { element: 'calcium', stretch: 0.12 },
} as const;
const IDS = ['common', 'sun', 'galaxy', 'both'] as const;

test.each(['en', 'cs'] as const)('KNOW-1 goes from the prism to the look back (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  const inOrder = [stops.prism, stops.lines, stops.shift, stops.mirror, stops.past];
  expect(headingsOnPage()).toEqual([...inOrder.map(({ name }) => name), game.title]);
});

test('KNOW-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('KNOW-3 the minigame has these four levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(IDS.map((level) => en.game.levels[level].title));
});

test.each(IDS)('KNOW-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { untouched, set } = await playToWin(level, en.game, judge, { hidden: HIDDEN[level] });
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

test('KNOW-4 hydrogen and sodium have their lines where nature has them', () => {
  const hydrogen = [...LINES.hydrogen].sort((a, b) => a - b);
  expect(hydrogen).toHaveLength(4);
  [410, 434, 486, 656].forEach((nanometres, index) => expect(Math.abs(hydrogen[index]! - nanometres)).toBeLessThanOrEqual(1));
  expect(LINES.sodium.filter((line) => Math.abs(line - 589) <= 1)).toHaveLength(2);
});

test('KNOW-5 the levels hide these elements, stretched by this much', () => {
  expect(LEVELS).toEqual(HIDDEN);
});

test('KNOW-6 the right element wins with a stretch within half a percent, and a wrong element comes first', async () => {
  await fc.assert(
    fc.property(fc.constantFrom(...IDS), fc.constantFrom(...ELEMENTS), fc.double({ min: 0, max: 0.2, noNaN: true }), (level, element, stretch) => {
      const off = stretch - HIDDEN[level].stretch;
      fc.pre(Math.abs(Math.abs(off) - 0.005) > 1e-6);
      const byStretch = off < -0.005 ? 'more' : off > 0.005 ? 'less' : 'won';
      expect(judge(level, { element, stretch })).toBe(element === HIDDEN[level].element ? byStretch : 'element');
    }),
    { numRuns: 1000 },
  );
  for (const level of IDS) {
    const { element, stretch } = HIDDEN[level];
    for (const off of [-0.0045, 0, 0.0045]) expect(judge(level, { element, stretch: stretch + off })).toBe('won');
    expect(judge(level, { element, stretch: stretch - 0.0055 })).toBe('more');
    expect(judge(level, { element, stretch: stretch + 0.0055 })).toBe('less');
  }
});
