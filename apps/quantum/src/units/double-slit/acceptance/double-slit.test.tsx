// Acceptance tests for quantum.double-slit. They prove what SPEC.md promises, through the unit's
// public interface (../contract and what it names in ../src, ../story and ../content), and they
// outlive the code: write them from the spec, without reading src/ or scenes.tsx. Each title
// starts with the ID of the requirement it proves.
import { screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { installBrowser, messagesOf, renderPage } from '@story/testing';
import { checkChapter, openLevel } from '@story/testing/chapter';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import View from '../src';
import { judge, WANTED, widthOf } from '../src/stripes';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

test('SLIT-1 the stops come in the order of the journey, and then the minigame', () => {
  const { waves, single, peek, large } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[waves, single, peek, large].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('SLIT-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

// Only one dial is shown in the first two levels, and the spec doesn't tell where the other one stands.
test.each(['gap', 'wave'])('SLIT-3 level %s is not won as it opens, and can be won with its only control', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  expect(await play.winsWith(level)).toBe(true);
});

test.each([
  ['both', { gap: 5, wave: 5 }],
  ['heavy', { gap: 8, wave: 1 }],
])('SLIT-3 level %s is not won as it opens, and can be won with its two controls', async (level, { gap, wave }) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  play.set('gap', gap);
  play.set('wave', wave);
  expect(await play.verdict()).toBe('won');
});

test('SLIT-4 the width is the wave divided by the distance', async () => {
  expect(widthOf(4, 8)).toBe(2);
  const length = fc.double({ min: 0.1, max: 100, noNaN: true });
  await fc.assert(fc.property(length, length, (gap, wave) => {
    expect(widthOf(gap, wave) / (wave / gap)).toBeCloseTo(1, 9);
  }));
});

const WIDTHS = { gap: 2, wave: 1 / 3, both: 1, heavy: 1 / 8 };
const SETTINGS = Array.from({ length: 12 }, (_, i) => i + 1).flatMap((gap) =>
  Array.from({ length: 10 }, (_, i) => ({ gap, wave: i + 1 })));

test('SLIT-5 the levels ask for 2, a third, 1 and an eighth, and at least three settings win level both', () => {
  for (const [level, width] of Object.entries(WIDTHS)) expect(WANTED).toHaveProperty(level, expect.closeTo(width, 9));
  expect(SETTINGS.filter((settings) => judge('both', settings) === 'won').length).toBeGreaterThanOrEqual(3);
});

test.each([
  ['gap', ['gap']],
  ['wave', ['wave']],
  ['both', ['gap', 'wave']],
])('SLIT-5 level %s lets the visitor change %j', async (level, dials) => {
  show();
  expect((await openLevel(en.game, level)).dials()).toEqual(dials);
});

test('SLIT-6 a width within 6% wins, and otherwise the hint says wider or finer', () => {
  for (const [level, wanted] of Object.entries(WIDTHS)) {
    for (const { gap, wave } of SETTINGS) {
      const width = wave / gap;
      const expected = Math.abs(width / wanted - 1) <= 0.06 ? 'won' : width < wanted ? 'wider' : 'finer';
      expect({ level, gap, wave, verdict: judge(level, { gap, wave }) }).toEqual({ level, gap, wave, verdict: expected });
    }
  }
});
