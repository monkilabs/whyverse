// Acceptance tests for quantum.light. They prove what SPEC.md promises, through the unit's
// public interface (../contract and what it names in ../src, ../story and ../content), and they
// outlive the code: write them from the spec, without reading src/ or scenes.tsx. Each title
// starts with the ID of the requirement it proves.
import { screen } from '@testing-library/react';
import { installBrowser, messagesOf, renderPage } from '@story/testing';
import { checkChapter, openLevel } from '@story/testing/chapter';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import View from '../src';
import { FREE, judge, jumpOf, LEVELS, STEPS } from '../src/ladder';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

test('LIGHT-1 the stops come in the order of the journey, and then the minigame', () => {
  const { drops, energy, ladder, laser } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[drops, energy, ladder, laser].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('LIGHT-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

const WINS: Record<keyof typeof en.game.levels, Record<string, number>> = {
  first: { energy: 10.2 },
  two: { energy: 12.1 },
  red: { energy: 1.9 },
  out: { energy: 13.6 },
};

test.each(Object.entries(WINS))('LIGHT-3 level %s is not won as it opens, and can be won with its controls', async (level, settings) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(settings)) play.set(control, value);
  expect(await play.verdict()).toBe('won');
});

test('LIGHT-4 the steps are those of hydrogen, and from 13.6 eV on the electron is free', () => {
  expect(STEPS).toEqual([0, 10.2, 12.1, 12.8, 13.1]);
  STEPS.forEach((step, index) => expect(Math.abs(step - 13.6 * (1 - 1 / (index + 1) ** 2))).toBeLessThanOrEqual(0.05 + 1e-9));
  expect(FREE).toBe(13.6);
  expect(jumpOf(1, 13.5)).toBeNull();
  expect(jumpOf(1, 13.6)).toBe('free');
  expect(jumpOf(1, 100)).toBe('free');
});

// In tenths of an eV, so that every sum is exact.
const HEIGHTS = [0, 102, 121, 128, 131];
const EDGE = 136;

/** Where the spec says that a photon takes the electron. */
function landing(from: number, tenths: number): number | 'free' | null {
  const reached = HEIGHTS[from - 1] + tenths;
  if (reached >= EDGE) return 'free';
  return HEIGHTS.includes(reached) ? HEIGHTS.indexOf(reached) + 1 : null;
}

test('LIGHT-4 the picture says how deep the steps lie, and no jump that a level asks for', async () => {
  show();
  const play = await openLevel(en.game, 'first');
  const words = play.words().join(' ');
  for (const depth of ['13.6', '3.4', '1.5', '0.8', '0.5']) expect(words).toContain(depth);
  for (const jump of ['10.2', '12.1', '1.9']) expect(words).not.toContain(jump);
});

test('LIGHT-5 only the exact distance to a higher step lifts the electron, or enough to set it free', () => {
  for (let from = 1; from <= 5; from += 1) {
    for (let tenths = 1; tenths <= 200; tenths += 1) {
      expect({ from, tenths, to: jumpOf(from, tenths / 10) }).toEqual({ from, tenths, to: landing(from, tenths) });
    }
  }
});

const GOALS = { first: { from: 1, to: 2 }, two: { from: 1, to: 3 }, red: { from: 2, to: 3 }, out: { from: 1, to: null } };

test('LIGHT-6 each level has its start and its goal', () => {
  expect(LEVELS).toEqual(GOALS);
});

test('LIGHT-7 a miss says whether the photon was weak or strong, hit another step, or set the electron free', () => {
  for (const [level, { from, to }] of Object.entries(GOALS)) {
    const needed = (to ? HEIGHTS[to - 1] : EDGE) - HEIGHTS[from - 1];
    for (let tenths = 1; tenths <= 200; tenths += 1) {
      const landed = landing(from, tenths);
      let expected = 'other';
      if (landed === (to ?? 'free')) expected = 'won';
      else if (landed === 'free') expected = 'gone';
      else if (landed === null) expected = tenths < needed ? 'weak' : 'strong';
      expect({ level, tenths, verdict: judge(level, { energy: tenths / 10 }) }).toEqual({ level, tenths, verdict: expected });
    }
  }
});
