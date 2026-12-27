// Acceptance tests for matter.climbing. They prove what SPEC.md promises, through the unit's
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
import { judge, MASSES, waveOf } from '../src/waves';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('CLIMB-1 the stops come in the order of the journey, and then the minigame', () => {
  const { cup, leak, whirl, wave } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[cup, leak, whirl, wave].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('CLIMB-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual([]);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"cool": {"kelvin": 1.9}, "crowd": {"gap": 2.8}, "heavy": {"kelvin": 0.4}, "both": {"kelvin": 0.5, "gap": 3}};
test.each(Object.keys(WINS))('CLIMB-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    play.set(control, Number(value));
  expect(await play.verdict()).toBe('won');
}, 20_000);

test('CLIMB-4 the wave follows the formula', () => {
  expect(MASSES).toEqual({ cool: 4, crowd: 4, heavy: 20, both: 7 });
  // By hand: the root of 4 is 2, so 2.91 at one degree, and half of that at four.
  expect(waveOf(1, 4)).toBeCloseTo(2.91, 9);
  expect(waveOf(4, 4)).toBeCloseTo(1.455, 9);
});

test('CLIMB-5 the verdict follows from how wide the wave is', () => {
  for (const [level, mass] of Object.entries(MASSES))
    for (let tenths = 1; tenths <= 60; tenths++)
      for (let fifths = 5; fifths <= 25; fifths++) {
        const [kelvin, gap] = [tenths / 10, fifths / 5];
        const share = 5.82 / Math.sqrt(mass * kelvin) / gap;
        if (Math.abs(share - 1) < 1e-9 || Math.abs(share - 1.12) < 1e-9) continue;
        expect([level, kelvin, gap, judge(level, { kelvin, gap })]).toEqual([level, kelvin, gap, share < 1 ? 'apart' : share > 1.12 ? 'over' : 'won']);
      }
});

test('CLIMB-6 each level shows only its own dials', async () => {
  show();
  for (const [level, dials] of [['cool', ['kelvin']], ['crowd', ['gap']], ['heavy', ['kelvin']], ['both', ['kelvin', 'gap']]] as const) expect((await openLevel(en.game, level)).dials()).toEqual(dials);
});

test('CLIMB-A1 cold and light means a long wave', () => {
  const [kelvins, masses] = [fc.double({ min: 0.01, max: 300, noNaN: true }), fc.double({ min: 1, max: 200, noNaN: true })];
  fc.assert(fc.property(kelvins, kelvins, masses, masses, (k1, k2, m1, m2) => {
    expect(waveOf(Math.min(k1, k2), Math.min(m1, m2))).toBeGreaterThanOrEqual(waveOf(Math.max(k1, k2), Math.max(m1, m2)));
  }));
});
