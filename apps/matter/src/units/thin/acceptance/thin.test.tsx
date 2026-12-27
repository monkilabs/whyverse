// Acceptance tests for matter.thin. They prove what SPEC.md promises, through the unit's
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
import { judge, SHEETS, sheetsAfter } from '../src/pulls';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('THIN-1 the stops come in the order of the journey, and then the minigame', () => {
  const { pencil, net, clear } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[pencil, net, clear].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('THIN-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual([]);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"flake": {"pulls": 3}, "speck": {"pulls": 9}, "line": {"pulls": 15}, "lead": {"pulls": 22}};
test.each(Object.keys(WINS))('THIN-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    play.set(control, Number(value));
  expect(await play.verdict()).toBe('won');
}, 20_000);

test('THIN-4 each pull leaves half of the sheets, and never less than one', () => {
  expect([0, 1, 2, 3, 4].map((pulls) => sheetsAfter(10, pulls))).toEqual([10, 5, 3, 2, 1]);
  expect(sheetsAfter(10, 30)).toBe(1);
});

test('THIN-5 a level is won with the fewest pulls that will do', () => {
  expect(SHEETS).toEqual({ flake: 8, speck: 500, line: 20_000, lead: 3_000_000 });
  for (const [level, sheets] of Object.entries(SHEETS)) {
    let left = sheets, fewest = 0;
    while (left > 1) { left = Math.ceil(left / 2); fewest += 1; }
    for (let pulls = 0; pulls <= 30; pulls++) expect([level, pulls, judge(level, { pulls })]).toEqual([level, pulls, pulls < fewest ? 'more' : pulls > fewest ? 'less' : 'won']);
  }
});

test('THIN-6 how many sheets are left stays secret until the check', async () => {
  show();
  const play = await openLevel(en.game, 'speck');
  play.set('pulls', 4);
  expect(play.words().join()).toContain('500 sheets');
  expect(play.words().join()).not.toContain('32');
  expect(await play.verdict()).toBe('more');
  expect(play.words().join()).toContain('32 sheets');
});

test('THIN-A1 pulling never adds a sheet', () => {
  fc.assert(fc.property(fc.integer({ min: 1, max: 1e9 }), fc.integer({ min: 0, max: 40 }), (sheets, pulls) => {
    expect(sheetsAfter(sheets, pulls + 1)).toBeLessThanOrEqual(sheetsAfter(sheets, pulls));
  }));
});
