// Acceptance tests for matter.solid. They prove what SPEC.md promises, through the unit's
// public interface (../contract and what it names in ../src, ../story and ../content), and they
// outlive the code: write them from the spec, without reading src/ or scenes.tsx. Each title
// starts with the ID of the requirement it proves.
import { screen } from '@testing-library/react';
import { factsOf } from '@story/define';
import { installBrowser, messagesOf, renderPage } from '@story/testing';
import { checkChapter, openLevel } from '@story/testing/chapter';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import View from '../src';
import { CHARGES, judge, ROOM } from '../src/seats';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('SOLID-1 the stops come in the order of the journey, and then the minigame', () => {
  const { empty, push, seats, star } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[empty, push, seats, star].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('SOLID-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual([]);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"helium": {"first": 2, "second": 0}, "carbon": {"first": 2, "second": 4}, "neon": {"first": 2, "second": 8, "third": 0}, "sodium": {"first": 2, "second": 8, "third": 1}};
test.each(Object.keys(WINS))('SOLID-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    play.set(control, Number(value));
  expect(await play.verdict()).toBe('won');
}, 20_000);

const every = (level: string) => {
  const all: [number, number, number, string][] = [];
  for (let first = 0; first <= 4; first++) for (let second = 0; second <= 10; second++) for (let third = 0; third <= 10; third++) all.push([first, second, third, judge(level, { first, second, third })]);
  return all;
};

test('SOLID-4 the rows and the atoms are the real ones', () => {
  expect(ROOM).toEqual([2, 8, 8]);
  expect(CHARGES).toEqual({ helium: 2, carbon: 6, neon: 10, sodium: 11 });
});

test('SOLID-5 the hint names the first thing that is wrong', () => {
  for (const [level, charge] of Object.entries(CHARGES))
    for (const [first, second, third, verdict] of every(level)) {
      const sum = first + second + third;
      const expected =
        first > 2 || second > 8 || third > 8 ? 'full'
        : sum < charge ? 'few'
        : sum > charge ? 'many'
        : (second > 0 && first < 2) || (third > 0 && (first < 2 || second < 8)) ? 'low' : 'won';
      expect([level, first, second, third, verdict]).toEqual([level, first, second, third, expected]);
    }
});

test('SOLID-A1 there is exactly one right way for each atom', () => {
  for (const level of Object.keys(CHARGES)) expect(every(level).filter(([, , , verdict]) => verdict === 'won')).toHaveLength(1);
});
