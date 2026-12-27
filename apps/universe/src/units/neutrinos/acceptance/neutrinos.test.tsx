// Acceptance tests for universe.neutrinos. They prove what SPEC.md promises, through the unit's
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
import { flashesOf, judge, sideOf, TRUTH } from '../src/trail';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const LEVELS = ['clear', 'below', 'noise', 'faint'] as const;
const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('NEUT-1 the stops come in the order of the journey, and then the minigame', () => {
  const { through, sun, change, ice, far } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[through, sun, change, ice, far].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('NEUT-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual(['far-galaxy']);
});

test.each(LEVELS)('NEUT-3 level %s is not won as it opens, and can be won with its control', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(play.dials()).toEqual(['from']);
  expect(await play.verdict()).not.toBe('won');
  play.set('from', Math.round(TRUTH[level]! / 5) * 5);
  expect(await play.verdict()).toBe('won');
}, 20_000);

/** From one direction to another, clockwise, from 0 to 359. */
const clockwise = (from: number, to: number) => (((to - from) % 360) + 360) % 360;

test('NEUT-4 the verdict follows from how far the arrow is off, and which way round is shorter', () => {
  for (const level of LEVELS)
    for (let from = 0; from < 360; from += 5) {
      const turn = clockwise(from, TRUTH[level]!);
      const off = Math.min(turn, 360 - turn);
      const expected = off <= 10 ? 'won' : off >= 170 ? 'back' : turn < 180 ? 'right' : 'left';
      expect([level, from, judge(level, { from })]).toEqual([level, from, expected]);
    }
});

test('NEUT-5 the flashes run from the side the neutrino came from to the other side', () => {
  for (const level of LEVELS) {
    const seen = flashesOf(level).filter((flash) => !flash.false);
    const times = seen.map(({ at }) => at);
    expect([Math.min(...times), Math.max(...times)]).toEqual([0, 1]);
    const turn = (TRUTH[level]! * Math.PI) / 180;
    /** How far a flash lies towards the place the neutrino came from. */
    const towards = ({ x, y }: { x: number; y: number }) => x * Math.sin(turn) + y * Math.cos(turn);
    const early = seen.filter(({ at }) => at < 0.3).map(towards);
    const late = seen.filter(({ at }) => at > 0.7).map(towards);
    expect(Math.min(...early)).toBeGreaterThan(0);
    expect(Math.max(...late)).toBeLessThan(0);
  }
});

test('NEUT-6 only one level has false alarms, and only one hardly any light', () => {
  const chance = (level: string) => flashesOf(level).filter((flash) => flash.false);
  expect(LEVELS.filter((level) => chance(level).length > 0)).toEqual(['noise']);
  const places = flashesOf('noise').map(({ x, y }) => `${x},${y}`);
  expect(new Set(places).size).toBe(places.length);
  const [faint, ...others] = [...LEVELS].reverse().map((level) => flashesOf(level).length);
  expect(faint).toBeLessThan(Math.min(...others));
});

test('NEUT-7 the name of the picture says where the first and the last flash were', async () => {
  show();
  for (const level of ['clear', 'below'] as const) {
    const flashes = flashesOf(level);
    const side = (at: number) => { const { x, y } = flashes.find((flash) => flash.at === at)!; return en.game.picture.sides[sideOf(x, y)]; };
    await openLevel(en.game, level);
    const name = screen.getByRole('img', { name: /slice through the ice/i }).getAttribute('aria-label');
    expect(name).toContain(`first flash was ${side(0)}`);
    expect(name).toContain(`last one ${side(1)}`);
  }
  expect((['n', 'e', 's', 'w'] as const).map((_, i) => sideOf([0, 1, 0, -1][i]!, [1, 0, -1, 0][i]!))).toEqual(['n', 'e', 's', 'w']);
  expect([sideOf(1, 1), sideOf(1, -1), sideOf(-1, -1), sideOf(-1, 1)]).toEqual(['ne', 'se', 'sw', 'nw']);
});

test('NEUT-A1 whoever follows the hints wins', () => {
  fc.assert(fc.property(fc.constantFrom(...LEVELS), fc.integer({ min: 0, max: 71 }), (level, start) => {
    let from = start * 5;
    for (let turns = 0; turns <= 36; turns++) {
      const verdict = judge(level, { from });
      if (verdict === 'won') return;
      from = (from + (verdict === 'left' ? 355 : 5)) % 360;
    }
    throw new Error(`Not won after 36 turns from ${start * 5} on ${level}`);
  }));
});
