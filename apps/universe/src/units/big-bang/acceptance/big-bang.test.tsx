// Acceptance tests for universe.big-bang. They prove what SPEC.md promises, through the unit's
// public interface (../src, ../story and ../contract), and they outlive the code: write them
// from the spec, without reading src/. Each title starts with the ID of the requirement it
// proves.
import { act, within } from '@testing-library/react';
import { checkChapter } from '@story/testing/chapter';
import { headingsOnPage, levelsOnPage, openChapter, openLevel, playToWin } from '../../../testing';
import type { Scene } from '../contract';
import View from '../src';
import { ANSWERS, MOMENTS, judge } from '../src/timeline';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const LEVELS = ['nuclei', 'clear', 'stars', 'home'] as const;
const CLOCK = [
  '1 second', '3 minutes', '1 day', '1,000 years', '380,000 years', '50 million years', '200 million years',
  '1 billion years', '5 billion years', '9.3 billion years', '10 billion years', '13.8 billion years',
];
const RIGHT = { nuclei: '3 minutes', clear: '380,000 years', stars: '200 million years', home: '9.3 billion years' } as const;

test.each(['en', 'cs'] as const)('BANG-1 goes from the bang to the end (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  const inOrder = [stops.bang, stops.soup, stops.glow, stops.dawn, stops.far, stops.end];
  expect(headingsOnPage()).toEqual([...inOrder.map(({ name }) => name), game.title]);
});

test('BANG-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('BANG-3 the minigame has these four levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(LEVELS.map((level) => en.game.levels[level].title));
});

test.each(LEVELS)('BANG-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { untouched, set } = await playToWin(level, en.game, judge);
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

describe.each(['en', 'cs'] as const)('the clock (%s)', (locale) => {
  const { game } = TEXTS[locale];

  /** What a page says at each of the twelve moments: the value of the dial, and the label of the window. */
  async function turnTheClock() {
    openChapter(View, TEXTS, locale);
    const play = await openLevel('home', game, locale);
    const dial = play.dial(game.controls.time);
    expect([dial.min, dial.max]).toEqual(['0', '11']);
    return CLOCK.map((_, place) => {
      act(() => play.set(game.controls.time, place));
      return { name: dial.getAttribute('aria-valuetext') ?? '', window: within(play.bench).getByRole('img').getAttribute('aria-label') ?? '' };
    });
  }

  test('BANG-4 has twelve moments, and each has its name', async () => {
    expect(MOMENTS).toHaveLength(12);
    const names = (await turnTheClock()).map(({ name }) => name);
    // A number and its unit may be kept on one line.
    if (locale === 'en') expect(names.map((name) => name.replace(/\s/g, ' '))).toEqual(CLOCK);
    expect(names).not.toContain('');
    expect(new Set(names).size).toBe(12);
  });

  test('BANG-4 says in words what the window shows at each moment', async () => {
    const words: Record<Scene, string> = game.picture.scenes;
    const said = (await turnTheClock()).map(({ window }) => window);
    expect(said.map((label, place) => label.endsWith(words[MOMENTS[place]!]))).toEqual(CLOCK.map(() => true));
    // Different scenes have different words, and every scene is there to be seen.
    expect(new Set(Object.values(words)).size).toBe(Object.keys(words).length);
    expect(new Set(MOMENTS)).toEqual(new Set(Object.keys(words)));
  });
});

test('BANG-4 BANG-5 the window shows what a level asks for at the moment that wins it, and today at the end', () => {
  const at = (name: string) => MOMENTS[CLOCK.indexOf(name)];
  expect(LEVELS.map((level) => at(RIGHT[level]))).toEqual(['nuclei', 'clear', 'stars', 'sun']);
  expect(at('13.8 billion years')).toBe('today');
});

test.each(LEVELS)('BANG-5 BANG-6 level %s is won at its moment only, and a miss says early or late', (level) => {
  const right = CLOCK.indexOf(RIGHT[level]);
  expect(ANSWERS[level]).toEqual([right]);
  expect(CLOCK.map((_, time) => judge(level, { time }))).toEqual(
    CLOCK.map((_, time) => (time < right ? 'early' : time > right ? 'late' : 'won')),
  );
});
