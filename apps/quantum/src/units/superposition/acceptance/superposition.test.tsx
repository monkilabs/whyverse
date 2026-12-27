// Acceptance tests for quantum.superposition. They prove what SPEC.md promises, through the unit's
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
import { chanceOf, judge, TURNS, WANTED } from '../src/turns';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

test('BOTH-1 the stops come in the order of the journey, and then the minigame', () => {
  const { coin, mix, cat } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[coin, mix, cat].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('BOTH-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

const WINS: Record<keyof typeof en.game.levels, Record<string, number>> = {
  // The dial for the turn counts the values of TURNS.
  half: { turn: TURNS.indexOf(90) },
  twice: { times: 2 },
  quarter: { turn: TURNS.indexOf(60), times: 1 },
  small: { turn: TURNS.indexOf(45), times: 4 },
};

test.each(Object.entries(WINS))('BOTH-3 level %s is not won as it opens, and can be won with its controls', async (level, settings) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(settings)) play.set(control, value);
  expect(await play.verdict()).toBe('won');
});

/** The chance of tails, as the spec says it. */
const chance = (angle: number) => Math.sin((angle * Math.PI) / 360) ** 2;

test('BOTH-4 the chance of tails is the square of the sine of half the whole angle', async () => {
  const known: [number, number, number][] = [[90, 0, 0], [60, 1, 0.25], [90, 1, 0.5], [45, 2, 0.5], [120, 1, 0.75], [180, 1, 1], [90, 2, 1], [90, 4, 0]];
  for (const [turn, times, tails] of known) expect(chanceOf(turn, times)).toBeCloseTo(tails, 9);
  await fc.assert(fc.property(fc.integer({ min: 0, max: 360 }), fc.integer({ min: 0, max: 30 }), (turn, times) => {
    expect(chanceOf(turn, times)).toBeCloseTo(chance(turn * times), 9);
  }));
});

test('BOTH-5 the levels ask for 50, 100, 25 and 100 percent', () => {
  expect(WANTED).toEqual({ half: 0.5, twice: 1, quarter: 0.25, small: 1 });
  expect(judge('half', { turn: 90, times: 1 })).toBe('won');
  expect(judge('twice', { turn: 90, times: 2 })).toBe('won');
  expect(judge('quarter', { turn: 60, times: 1 })).toBe('won');
  expect(judge('small', { turn: 45, times: 4 })).toBe('won');
});

test('BOTH-5 level half has one turn, and level twice only counts turns', async () => {
  show();
  expect((await openLevel(en.game, 'half')).dials()).toEqual(['turn']);
  const twice = await openLevel(en.game, 'twice');
  expect(twice.dials()).toEqual(['times']);
  // Two make a whole only when each is a quarter.
  twice.set('times', 2);
  expect(await twice.verdict()).toBe('won');
});

test('BOTH-5 in level small, any turn of more than 45 degrees is too large', () => {
  const large = TURNS.filter((turn) => turn > 45);
  expect(large).not.toHaveLength(0);
  for (const turn of large) {
    for (let times = 1; times <= 12; times += 1) expect([turn, times, judge('small', { turn, times })]).toEqual([turn, times, 'large']);
  }
});

test('BOTH-6 half a percent is close enough, and otherwise the hint tells where the arrow is', () => {
  const wanted = { half: 0.5, twice: 1, quarter: 0.25, small: 1 };
  for (const [level, tails] of Object.entries(wanted)) {
    for (const turn of TURNS.filter((each) => level !== 'small' || each <= 45)) {
      for (let times = 1; times <= 12; times += 1) {
        const angle = (turn * times) % 360;
        const off = chance(angle) - tails;
        const expected = Math.abs(off) <= 0.005 ? 'won' : angle > 180 ? 'far' : off < 0 ? 'more' : 'less';
        expect({ level, turn, times, verdict: judge(level, { turn, times }) }).toEqual({ level, turn, times, verdict: expected });
      }
    }
  }
});

test('BOTH-6 an arrow that is back at the top has all of its way before it', () => {
  const back: [string, number, number][] = [
    ['half', 90, 4], ['half', 180, 2], ['twice', 90, 4], ['twice', 90, 8], ['quarter', 60, 6], ['quarter', 120, 3], ['small', 45, 8], ['small', 30, 12],
  ];
  for (const [level, turn, times] of back) expect([level, turn, times, judge(level, { turn, times })]).toEqual([level, turn, times, 'more']);
});

test('BOTH-7 a hundred looks appear only after a check, with as many tails as the chance says', async () => {
  show();
  const play = await openLevel(en.game, 'half');
  /** How many of the hundred have each colour. */
  const looks = () => {
    const hundred = [...play.picture().querySelectorAll('g')].map((group) => [...group.children].filter((each) => each.tagName === 'circle')).find((group) => group.length === 100) ?? [];
    const colours = hundred.map((look) => look.getAttribute('fill') ?? '');
    return Object.fromEntries([...new Set(colours)].map((colour) => [colour, colours.filter((each) => each === colour).length]));
  };
  play.set('turn', TURNS.indexOf(30));
  expect(Object.values(looks())).toEqual([100]);
  expect(play.words().join()).not.toContain('%');

  // sin²(15°) is 6.7%.
  await play.verdict();
  expect(Object.values(looks()).sort((a, b) => a - b)).toEqual([7, 93]);
  expect(play.words()).toContain('7% tails');
  const [tails] = Object.entries(looks()).find(([, count]) => count === 7) ?? [];

  play.set('turn', TURNS.indexOf(120));
  await play.verdict();
  expect(looks()).toHaveProperty([String(tails)], 75);
  expect(play.words()).toContain('75% tails');
});

test('BOTH-A1 the chance lies between 0 and 1, and two full turns more change nothing', async () => {
  const angle = fc.double({ min: 0, max: 3600, noNaN: true });
  await fc.assert(fc.property(angle, fc.integer({ min: 0, max: 100 }), (turn, times) => {
    expect(chanceOf(turn, times)).toBeGreaterThanOrEqual(0);
    expect(chanceOf(turn, times)).toBeLessThanOrEqual(1);
  }));
  await fc.assert(fc.property(angle, (turn) => {
    expect(chanceOf(turn + 720, 1)).toBeCloseTo(chanceOf(turn, 1), 9);
  }));
});
