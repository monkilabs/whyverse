// Acceptance tests for matter.magnets. They prove what SPEC.md promises, through the unit's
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
import { COMPASSES, judge, needleOf } from '../src/field';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('MAG-1 the stops come in the order of the journey, and then the minigame', () => {
  const { spins, half, patches, earth } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[spins, half, patches, earth].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('MAG-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual([]);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"above": {"turn": 0}, "beside": {"turn": 180}, "corner": {"turn": 110}, "far": {"turn": 30}};
test.each(Object.keys(WINS))('MAG-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    play.set(control, Number(value));
  expect(await play.verdict()).toBe('won');
}, 20_000);

const RAD = Math.PI / 180;
/** The formula of the spec, on paper: vectors, x to the right and y up. */
function needle(at: readonly [number, number], turn: number): number {
  const size = Math.hypot(...at);
  const [rx, ry] = [at[0] / size, at[1] / size];
  const [mx, my] = [Math.sin(turn * RAD), Math.cos(turn * RAD)];
  const along = 3 * (mx * rx + my * ry);
  return (Math.atan2(along * rx - mx, along * ry - my) / RAD + 360) % 360;
}
const apart = (one: number, two: number) => Math.abs(((one - two + 540) % 360) - 180);

test('MAG-4 the needle follows the field of the magnet', () => {
  expect(needleOf([0, 1], 0)).toBeCloseTo(0, 9);
  expect(needleOf([1, 0], 0)).toBeCloseTo(180, 9);
  for (const { at } of Object.values(COMPASSES))
    for (let turn = 0; turn < 360; turn += 5) expect(apart(needleOf(at, turn), needle(at, turn))).toBeLessThan(1e-6);
});

test('MAG-5 the hints lead to the one right position, which is at most 10 degrees from every win', () => {
  for (const [level, { at, wish }] of Object.entries(COMPASSES)) {
    // The best position, found by trying all of them.
    const best = Array.from({ length: 3600 }, (_, i) => i / 10).reduce((a, b) => (apart(needle(at, b), wish) < apart(needle(at, a), wish) ? b : a));
    for (let turn = 0; turn < 360; turn += 5) {
      const off = apart(turn, best);
      if (Math.abs(off - 10) < 0.2 || off > 179) continue;
      const clockwise = ((best - turn + 360) % 360) < 180;
      expect([level, turn, judge(level, { turn })]).toEqual([level, turn, off < 10 ? 'won' : clockwise ? 'right' : 'left']);
    }
  }
});

test('MAG-6 the picture says where the compass is, and keeps the needle to itself until the check', async () => {
  show();
  const play = await openLevel(en.game, 'beside');
  const picture = () => screen.getByRole('img', { name: /a magnet in the middle/i });
  expect(picture().getAttribute('aria-label')).toBe('A magnet in the middle and a compass on its right. The needle should point up.');
  const before = picture().querySelectorAll('path, polygon').length;
  await play.verdict();
  expect(picture().querySelectorAll('path, polygon').length).toBeGreaterThan(before);
});

test('MAG-A1 magnet and needle turn opposite ways', () => {
  fc.assert(fc.property(fc.constantFrom(...Object.values(COMPASSES)), fc.integer({ min: 0, max: 359 }), ({ at }, turn) => {
    const change = ((needleOf(at, turn + 1) - needleOf(at, turn) + 540) % 360) - 180;
    expect(change).toBeLessThan(0);
  }));
});
