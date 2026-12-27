// Acceptance tests for quantum.machines. They prove what SPEC.md promises, through the unit's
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
import { chanceAfter, DOORS, judge } from '../src/search';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

/** Where the circles in the picture are: those of the picture itself, and one for each check. */
const marksIn = (picture: HTMLElement) => [...picture.querySelectorAll('circle')].map((mark) => `${mark.getAttribute('cx')} ${mark.getAttribute('cy')}`);

test('TOOL-1 the stops come in the order of the journey, and then the minigame', () => {
  const { pocket, clock, qubit, giant, guests, computer, open } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[pocket, clock, qubit, giant, guests, computer, open].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('TOOL-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

const WINS: Record<keyof typeof en.game.levels, Record<string, number>> = {
  four: { rounds: 1 },
  sixteen: { rounds: 3 },
  sixty: { rounds: 6 },
};

test.each(Object.entries(WINS))('TOOL-3 level %s is not won as it opens, and can be won with its controls', async (level, settings) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(settings)) play.set(control, value);
  expect(await play.verdict()).toBe('won');
});

/** The chance of the right door, as the spec says it. */
const chance = (doors: number, rounds: number) => Math.sin((2 * rounds + 1) * Math.asin(1 / Math.sqrt(doors))) ** 2;

test('TOOL-4 the chance follows Grover’s formula', async () => {
  expect(chanceAfter(4, 0)).toBeCloseTo(0.25, 9);
  expect(chanceAfter(4, 1)).toBeCloseTo(1, 9);
  expect(chanceAfter(16, 0)).toBeCloseTo(1 / 16, 9);
  await fc.assert(fc.property(fc.integer({ min: 2, max: 10_000 }), fc.integer({ min: 0, max: 200 }), (doors, rounds) => {
    expect(chanceAfter(doors, rounds)).toBeCloseTo(chance(doors, rounds), 9);
  }));
});

const LEVELS = { four: { doors: 4, top: 1 }, sixteen: { doors: 16, top: 3 }, sixty: { doors: 64, top: 6 } };
const ROUNDS = Array.from({ length: 31 }, (_, rounds) => rounds);
/** After four doors’ first round, others are exactly as good: rounding must not decide. */
const asGood = ({ doors, top }: { doors: number; top: number }, rounds: number) => rounds >= top && chance(doors, rounds) >= chance(doors, top) - 1e-9;

test('TOOL-5 4, 16 and 64 doors are won after 1, 3 and 6 rounds, or later when that is as good', () => {
  expect(DOORS).toEqual({ four: 4, sixteen: 16, sixty: 64 });
  for (const [level, about] of Object.entries(LEVELS)) {
    const winners = ROUNDS.filter((rounds) => judge(level, { rounds }) === 'won');
    expect([level, winners[0]]).toEqual([level, about.top]);
    expect([level, winners]).toEqual([level, ROUNDS.filter((rounds) => asGood(about, rounds))]);
  }
});

test('TOOL-6 a miss says few before the first top of the wave and many after it', () => {
  for (const [level, about] of Object.entries(LEVELS)) {
    const misses = ROUNDS.filter((rounds) => !asGood(about, rounds));
    expect([level, misses.map((rounds) => [rounds, judge(level, { rounds })])])
      .toEqual([level, misses.map((rounds) => [rounds, rounds < about.top ? 'few' : 'many'])]);
  }
});

test('TOOL-7 how sure the computer is appears only after a check, and earlier checks of the level stay', async () => {
  show();
  const play = await openLevel(en.game, 'sixteen');
  const lights = () => [...play.picture().querySelectorAll('[opacity]')].map((each) => Number(each.getAttribute('opacity')).toFixed(6));
  const untouched = { marks: marksIn(play.picture()), lights: lights() };
  let before = untouched.marks;
  for (const rounds of [0, 1, 5]) {
    play.set('rounds', rounds);
    expect(play.words().join()).not.toMatch(/\d/);
    expect(marksIn(play.picture())).toEqual(before);
    // The doors mustn't give it away either. Nothing but the marks of earlier checks has changed.
    if (before === untouched.marks) expect(lights()).toEqual(untouched.lights);
    await play.verdict();
    expect(play.words()).toContain(`${Math.round(chance(16, rounds) * 100)}%`);
    const after = marksIn(play.picture());
    expect(after).toHaveLength(before.length + 1);
    expect(after).toEqual(expect.arrayContaining(before));
    before = after;
  }
});
