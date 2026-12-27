// Acceptance tests for matter.switch. They prove what SPEC.md promises, through the unit's
// public interface (../contract and what it names in ../src, ../story and ../content), and they
// outlive the code: write them from the spec, without reading src/ or scenes.tsx. Each title
// starts with the ID of the requirement it proves.
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { factsOf } from '@story/define';
import { installBrowser, messagesOf, renderPage } from '@story/testing';
import { checkChapter, openLevel } from '@story/testing/chapter';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import View from '../src';
import { judge, lampOn, RULES } from '../src/circuit';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('SWITCH-1 the stops come in the order of the journey, and then the minigame', () => {
  const { between, gate, chip, first } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[between, gate, chip, first].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('SWITCH-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual([]);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"both": {"wiring": "row", "a": "closes-a", "b": "closes-b"}, "either": {"wiring": "side", "a": "closes-a", "b": "closes-b"}, "neither": {"wiring": "row", "a": "opens-a", "b": "opens-b"}, "only": {"wiring": "row", "a": "closes-a", "b": "opens-b"}};
test.each(Object.keys(WINS))('SWITCH-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    if (typeof value === 'number') play.set(control, value);
    else await userEvent.click(screen.getByRole('radio', { name: (en.game.options as Record<string, string>)[value]! }));
  expect(await play.verdict()).toBe('won');
}, 20_000);

const CASES = [[false, false, 'none'], [true, false, 'a'], [false, true, 'b'], [true, true, 'ab']] as const;
const CIRCUITS = ['row', 'side'].flatMap((wiring) => ['closes-a', 'opens-a'].flatMap((a) => ['closes-b', 'opens-b'].map((b) => ({ wiring, a, b }))));

test('SWITCH-4 current finds its way through the switches', () => {
  for (const circuit of CIRCUITS)
    for (const [a, b] of CASES) {
      const through = [circuit.a === 'closes-a' ? a : !a, circuit.b === 'closes-b' ? b : !b];
      expect(lampOn(circuit, a, b)).toBe(circuit.wiring === 'row' ? through.every(Boolean) : through.some(Boolean));
    }
});

test('SWITCH-5 the rules are the ones that the goals name', () => {
  const table = Object.fromEntries(Object.entries(RULES).map(([level, rule]) => [level, CASES.map(([a, b]) => rule(a, b))]));
  expect(table).toEqual({ both: [false, false, false, true], either: [false, true, true, true], neither: [true, false, false, false], only: [false, true, false, false] });
});

test('SWITCH-6 the hint names the first case that goes wrong', () => {
  for (const [level, rule] of Object.entries(RULES))
    for (const circuit of CIRCUITS) {
      const wrong = CASES.find(([a, b]) => lampOn(circuit, a, b) !== rule(a, b));
      expect(judge(level, circuit)).toBe(wrong ? wrong[2] : 'won');
    }
});

test('SWITCH-7 what the lamp does is shown only after a check', async () => {
  show();
  const play = await openLevel(en.game, 'both');
  expect(play.words().join()).not.toContain(en.game.picture.pressed);
  await play.verdict();
  expect(play.words().join()).toContain(en.game.picture.pressed);
});

test('SWITCH-A1 there is exactly one right circuit for each rule', () => {
  for (const level of Object.keys(RULES)) expect(CIRCUITS.filter((circuit) => judge(level, circuit) === 'won')).toHaveLength(1);
});
