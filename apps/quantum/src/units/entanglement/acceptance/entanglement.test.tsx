// Acceptance tests for quantum.entanglement. They prove what SPEC.md promises, through the unit's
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
import { judge, LIMIT, pointsOf } from '../src/odds';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

/** Where the circles in the picture are: those of the picture itself, and one for each check. */
const marksIn = (picture: HTMLElement) => [...picture.querySelectorAll('circle')].map((mark) => `${mark.getAttribute('cx')} ${mark.getAttribute('cy')}`);

test('PAIR-1 the stops come in the order of the journey, and then the minigame', () => {
  const { twins, secret, far, key, net } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[twins, secret, far, key, net].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('PAIR-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

const WINS: Record<keyof typeof en.game.levels, Record<string, number>> = {
  beat: { angle: 45 },
  top: { angle: 45 },
  light: { angle: 22.5 },
};

test.each(Object.entries(WINS))('PAIR-3 level %s is not won as it opens, and can be won with its controls', async (level, settings) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(settings)) play.set(control, value);
  expect(await play.verdict()).toBe('won');
});

/** The points for spins, as the spec says them. */
const points = (degrees: number) => 3 * Math.cos((degrees * Math.PI) / 180) - Math.cos((3 * degrees * Math.PI) / 180);
const angles = fc.double({ min: -360, max: 360, noNaN: true });

test('PAIR-4 the points are 3·cos(x) − cos(3x), with twice the angle for photons', async () => {
  expect(pointsOf('spin', 0)).toBeCloseTo(2, 9);
  expect(pointsOf('spin', 45)).toBeCloseTo(2 * Math.SQRT2, 9);
  expect(pointsOf('spin', 60)).toBeCloseTo(2.5, 9);
  expect(pointsOf('light', 30)).toBeCloseTo(2.5, 9);
  await fc.assert(fc.property(angles, (angle) => {
    expect(pointsOf('spin', angle)).toBeCloseTo(points(angle), 9);
    expect(pointsOf('light', angle)).toBeCloseTo(points(2 * angle), 9);
  }));
});

test('PAIR-5 the limit for pairs that agreed beforehand is 2, and every picture shows it', async () => {
  expect(LIMIT).toBe(2);
  show();
  for (const level of Object.keys(en.game.levels)) {
    expect((await openLevel(en.game, level)).words()).toContain(en.game.picture.limit);
  }
});

/** Every angle that the dial can show. */
const DIAL = Array.from({ length: 37 }, (_, step) => step * 2.5);

test('PAIR-6 more than 2.4 points win level beat, 45 degrees level top, and 22.5 degrees level light', () => {
  const winners = (level: string) => DIAL.filter((angle) => judge(level, { angle }) === 'won');
  expect(winners('beat')).toEqual(DIAL.filter((angle) => points(angle) > 2.4));
  expect(winners('top')).toEqual([45]);
  expect(winners('light')).toEqual([22.5]);
});

test('PAIR-7 a miss says small below the best angle and large above it', () => {
  for (const [level, best] of Object.entries({ beat: 45, top: 45, light: 22.5 })) {
    const misses = DIAL.filter((angle) => judge(level, { angle }) !== 'won');
    expect(misses.map((angle) => [angle, judge(level, { angle })])).toEqual(misses.map((angle) => [angle, angle < best ? 'small' : 'large']));
  }
});

test('PAIR-8 the points appear only after a check, and earlier checks of the level stay', async () => {
  show();
  const beat = await openLevel(en.game, 'beat');
  const untouched = marksIn(beat.picture());
  let before = untouched;
  for (const [angle, shown] of [[10, '2.09 points'], [15, '2.19 points'], [80, '1.02 points']] as const) {
    beat.set('angle', angle);
    expect(beat.words().join()).not.toMatch(/\d/);
    expect(marksIn(beat.picture())).toEqual(before);
    await beat.verdict();
    expect(beat.words()).toContain(shown);
    const after = marksIn(beat.picture());
    expect(after).toHaveLength(before.length + 1);
    expect(after).toEqual(expect.arrayContaining(before));
    before = after;
  }
  expect(marksIn((await openLevel(en.game, 'top')).picture())).toEqual(untouched);
});

test('PAIR-A1 no angle gives more than 2√2 points', async () => {
  await fc.assert(fc.property(fc.constantFrom('spin' as const, 'light' as const), angles, (kind, angle) => {
    expect(Math.abs(pointsOf(kind, angle))).toBeLessThanOrEqual(2 * Math.SQRT2 + 1e-9);
  }), { numRuns: 1000 });
});
