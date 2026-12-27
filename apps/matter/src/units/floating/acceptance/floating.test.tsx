// Acceptance tests for matter.floating. They prove what SPEC.md promises, through the unit's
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
import { judge, LIMITS, STEPS } from '../src/limits';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('FLOAT-1 the stops come in the order of the journey, and then the minigame', () => {
  const { zero, pairs, float, race } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[zero, pairs, float, race].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('FLOAT-2 every fact passes the audit, every text exists in both languages, and what is not certain says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual(['race-room']);
});

/** Settings that win each level: numbers for dials, IDs of options for choices. */
const WINS: Record<string, Record<string, number | string>> = {"all": {"kelvin": 1}, "two": {"kelvin": 3}, "one": {"kelvin": 4}, "warm": {"kelvin": 7}};
test.each(Object.keys(WINS))('FLOAT-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(WINS[level]!))
    play.set(control, Number(value));
  expect(await play.verdict()).toBe('won');
}, 20_000);

test('FLOAT-4 the limits and the steps are the ones of the spec', () => {
  expect(LIMITS).toEqual({ mercury: 4.2, lead: 7.2, niobium: 9.2, ceramic: 30 });
  expect(STEPS).toEqual([2, 4, 6, 8, 10, 15, 20, 28, 35, 77]);
});

/** What a check says at each step of the dial, from cold to warm. */
const verdicts = (level: string) => STEPS.map((kelvin) => judge(level, { kelvin }));

test('FLOAT-5 FLOAT-6 the verdict follows from who floats', () => {
  const [w, c] = ['warmer', 'colder'];
  expect(verdicts('all')).toEqual([w, 'won', c, c, c, c, c, c, c, c]);
  expect(verdicts('two')).toEqual([w, w, w, 'won', c, c, c, c, c, c]);
  expect(verdicts('one')).toEqual([w, w, w, w, 'won', 'cooler', 'cooler', 'cooler', c, c]);
  expect(verdicts('warm')).toEqual([w, w, w, w, w, w, w, 'won', c, c]);
});

test('FLOAT-7 who falls stays secret until the check', async () => {
  show();
  const play = await openLevel(en.game, 'one');
  const magnets = () => Array.from(screen.getByRole('img', { name: /four pucks/i }).querySelectorAll('.magnet'), (magnet) => magnet.getAttribute('data-floats'));
  play.set('kelvin', 3);
  expect(magnets()).toEqual(['true', 'true', 'true', 'true']);
  expect(await play.verdict()).toBe('warmer');
  expect(magnets()).toEqual(['false', 'false', 'true', 'true']);
});

test('FLOAT-7 how much each of them stands comes with the solution', async () => {
  show();
  const play = await openLevel(en.game, 'one');
  // Nowhere on the page, not even in the fact below the game.
  const niobium = () => screen.queryAllByText(/9\.2/).length;
  expect(await play.verdict()).not.toBe('won');
  expect(niobium()).toBe(0);
  play.set('kelvin', 4);
  expect(await play.verdict()).toBe('won');
  expect(niobium()).toBe(1);
});

test('FLOAT-A1 only one step wins', () => {
  for (const level of ['all', 'two', 'one', 'warm']) expect(verdicts(level).filter((verdict) => verdict === 'won')).toHaveLength(1);
});
