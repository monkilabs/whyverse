// Acceptance tests for universe.galaxies. They prove what SPEC.md promises, through the unit's
// public interface (../src, ../story and ../contract), and they outlive the code: write them
// from the spec, without reading src/. Each title starts with the ID of the requirement it
// proves.
import { checkChapter } from '@story/testing/chapter';
import { checkIt, headingsOnPage, levelsOnPage, openChapter, openLevel, playToWin } from '../../../testing';
import View from '../src';
import { ANSWERS, judge } from '../src/sorter';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const LEVELS = ['whirl', 'egg', 'bar', 'mess', 'edge'] as const;
const DRAWERS = { whirl: 'spiral', egg: 'elliptical', bar: 'barred', mess: 'irregular', edge: 'spiral' } as const;
const SHAPES = ['spiral', 'barred', 'elliptical', 'irregular'] as const;
/** What a hint must not give away. Czech words change their endings, so these are their beginnings. */
const NAMES = { en: /spiral|\bbar\b|barred|elliptic|irregular/i, cs: /spirál|příčk|elipti|nepravideln/i };

const misses = LEVELS.flatMap((level) => SHAPES.filter((shape) => shape !== DRAWERS[level]).map((shape) => [level, shape] as const));

// The pictures are drawn on a canvas, which jsdom has not.
beforeEach(() => void jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null));
afterEach(() => jest.restoreAllMocks());

test.each(['en', 'cs'] as const)('GAL-1 goes from the Milky Way to the little red dots (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  const inOrder = [stops.milky, stops.shapes, stops.meet, stops.deep, stops.dots];
  expect(headingsOnPage()).toEqual([...inOrder.map(({ name }) => name), game.title]);
});

test('GAL-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('GAL-3 the minigame has these five levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(LEVELS.map((level) => en.game.levels[level].title));
});

test.each(LEVELS)('GAL-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { untouched, set } = await playToWin(level, en.game, judge);
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

test('GAL-4 each picture belongs in its drawer, and in no other', () => {
  expect(ANSWERS).toEqual(DRAWERS);
  for (const level of LEVELS) expect(judge(level, { shape: DRAWERS[level] })).toBe('won');
  for (const [level, shape] of misses) expect(judge(level, { shape })).not.toBe('won');
});

test.each(misses)('GAL-5 picture %s in the drawer %s gives a hint that names no drawer', async (level, shape) => {
  const hint = judge(level, { shape }) as keyof typeof en.game.hints;
  expect(Object.keys(en.game.hints)).toContain(hint);
  expect(en.game.hints[hint]).not.toMatch(NAMES.en);
  expect(cs.game.hints[hint]).not.toMatch(NAMES.cs);

  openChapter(View, TEXTS);
  const play = await openLevel(level, en.game);
  await play.choose(en.game.options[shape]);
  expect(await checkIt(play)).toEqual({ won: false, says: en.game.hints[hint] });
});
