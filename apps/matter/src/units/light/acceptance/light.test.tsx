// Acceptance tests for matter.light. They prove what SPEC.md promises, through the unit's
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
import { judge, WANTED } from '../src/mix';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('GLOW-1 the stops come in the order of the journey, and then the minigame', () => {
  const { led, white, eye, fibre } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[led, white, eye, fibre].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('GLOW-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual([]);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"white": {"blue": 10}, "yellow": {"red": 10, "green": 10, "blue": 0}, "violet": {"red": 6, "green": 0, "blue": 10}, "candle": {"red": 10, "green": 6, "blue": 2}};
test.each(Object.keys(WINS))('GLOW-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    play.set(control, Number(value));
  expect(await play.verdict()).toBe('won');
}, 20_000);

const LAMPS = ['red', 'green', 'blue'] as const;
const tenths = fc.integer({ min: 0, max: 10 });

test('GLOW-4 the wanted lights are the ones of the spec', () => {
  expect(WANTED).toEqual({ white: { red: 10, green: 10, blue: 10 }, yellow: { red: 10, green: 10, blue: 0 }, violet: { red: 6, green: 0, blue: 10 }, candle: { red: 10, green: 6, blue: 2 } });
});

test('GLOW-5 the hint names the lamp that is farthest off', () => {
  for (const [level, wanted] of Object.entries(WANTED))
    for (let red = 0; red <= 10; red++) for (let green = 0; green <= 10; green++) for (let blue = 0; blue <= 10; blue++) {
      const mix = { red, green, blue };
      const off = LAMPS.map((lamp) => Math.abs(mix[lamp] - wanted[lamp]));
      const most = Math.max(...off), lamp = LAMPS[off.indexOf(most)]!;
      const expected = most <= 1 ? 'won' : `${lamp}-${mix[lamp] < wanted[lamp] ? 'more' : 'less'}`;
      if (judge(level, mix) !== expected) throw new Error(`${level} ${red} ${green} ${blue}: ${judge(level, mix)} and not ${expected}`);
    }
});

test('GLOW-6 level white has only the dial for blue', async () => {
  show();
  expect((await openLevel(en.game, 'white')).dials()).toEqual(['blue']);
});

test('GLOW-A1 whoever follows the hints wins', () => {
  fc.assert(fc.property(fc.constantFrom(...Object.keys(WANTED)), tenths, tenths, tenths, (level, red, green, blue) => {
    const mix: Record<string, number> = { red, green, blue };
    for (let step = 0; step <= 30; step++) {
      const verdict = judge(level, mix);
      if (verdict === 'won') return;
      const [lamp, way] = verdict.split('-') as [string, string];
      mix[lamp]! += way === 'more' ? 1 : -1;
    }
    throw new Error(`${level} was not won after 30 steps from ${red}, ${green}, ${blue}`);
  }));
});
