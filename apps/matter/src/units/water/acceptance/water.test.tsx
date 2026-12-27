// Acceptance tests for matter.water. They prove what SPEC.md promises, through the unit's
// public interface (../contract and what it names in ../src, ../story and ../content), and they
// outlive the code: write them from the spec, without reading src/ or scenes.tsx. Each title
// starts with the ID of the requirement it proves.
import { screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { factsOf } from '@story/define';
import { installBrowser, messagesOf, renderPage } from '@story/testing';
import { checkChapter, openLevel } from '@story/testing/chapter';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import View from '../src';
import { judge, stateOf } from '../src/heat';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('WATER-1 the stops come in the order of the journey, and then the minigame', () => {
  const { ice, melt, boil, kinds } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[ice, melt, boil, kinds].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('WATER-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual(['melt-hot', 'kinds-planet']);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"melt": {"energy": 340}, "half": {"energy": 170}, "boil": {"energy": 750}, "gone": {"energy": 3010}};
test.each(Object.keys(WINS))('WATER-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    play.set(control, Number(value));
  expect(await play.verdict()).toBe('won');
}, 20_000);

test('WATER-4 the ice melts, the water warms up, and then it boils away', () => {
  expect(stateOf(0)).toEqual({ ice: 1, celsius: 0, steam: 0 });
  expect(stateOf(167)).toEqual({ ice: 0.5, celsius: 0, steam: 0 });
  const warm = stateOf(334 + 4.186 * 50);
  expect([warm.ice, warm.steam]).toEqual([0, 0]);
  expect(warm.celsius).toBeCloseTo(50, 9);
  const boiling = stateOf(334 + 418.6 + 1128);
  expect([boiling.ice, boiling.celsius]).toEqual([0, 100]);
  expect(boiling.steam).toBeCloseTo(0.5, 9);
  expect(stateOf(9999)).toEqual({ ice: 0, celsius: 100, steam: 1 });
});

test('WATER-5 the hint tells whether more or less heat is needed', () => {
  for (const [level, from, to] of [['melt', 334, 334 + 3 * 4.186], ['half', 0.45 * 334, 0.55 * 334], ['boil', 334 + 97 * 4.186, 334 + 418.6 + 22.56], ['gone', 334 + 418.6 + 0.99 * 2256, 334 + 418.6 + 2256 + 50]] as const)
    for (let energy = 0; energy <= 3200; energy += 10)
      expect([level, energy, judge(level, { energy })]).toEqual([level, energy, energy < from ? 'more' : energy > to ? 'less' : 'won']);
});

test('WATER-6 what the heat did stays secret until the check', async () => {
  show();
  const play = await openLevel(en.game, 'half');
  play.set('energy', 100);
  expect(play.words().join()).toContain(en.game.picture.before);
  expect(play.words().join()).not.toContain('70%');
  expect(await play.verdict()).toBe('more');
  expect(play.words().join()).toContain('70%');
});

test('WATER-A1 more heat never cools anything', () => {
  const heat = fc.double({ min: 0, max: 5000, noNaN: true });
  fc.assert(fc.property(heat, heat, (one, two) => {
    const [less, more] = [stateOf(Math.min(one, two)), stateOf(Math.max(one, two))];
    expect(more.ice).toBeLessThanOrEqual(less.ice);
    expect(more.steam).toBeGreaterThanOrEqual(less.steam);
    expect(more.celsius).toBeGreaterThanOrEqual(less.celsius);
  }));
});
