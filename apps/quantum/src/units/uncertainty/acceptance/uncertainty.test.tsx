// Acceptance tests for quantum.uncertainty. They prove what SPEC.md promises, through the unit's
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
import { blurOf, GATES, judge } from '../src/squeeze';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

test('BLUR-1 the stops come in the order of the journey, and then the minigame', () => {
  const { trade, photo, jail } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[trade, photo, jail].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('BLUR-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

// The widest cloud that the first gate lets through has the least blurred speed, and the heaviest one even less.
test.each(Object.keys(en.game.levels))('BLUR-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  play.set('width', GATES[level].place ?? Number(play.dial('width').max));
  if (play.dials().includes('mass')) play.set('mass', Number(play.dial('mass').max));
  expect(await play.verdict()).toBe('won');
});

const width = fc.double({ min: 0.01, max: 100, noNaN: true });
const mass = fc.double({ min: 1, max: 1000, noNaN: true });

test('BLUR-4 the blur of the speed is one half by the width and by the mass', async () => {
  expect(blurOf(1, 1)).toBe(0.5);
  expect(blurOf(2, 1)).toBe(0.25);
  expect(blurOf(0.5, 4)).toBe(0.25);
  await fc.assert(fc.property(width, mass, (w, m) => {
    expect(blurOf(w, m) * w * m).toBeCloseTo(0.5, 9);
  }));
});

test('BLUR-5 level narrow has only the first gate, steady only the second, both and heavy have both', () => {
  const closed = Object.fromEntries(Object.entries(GATES).map(([level, { place, speed }]) => [level, [place !== null, speed !== null]]));
  expect(closed).toEqual({ narrow: [true, false], steady: [false, true], both: [true, true], heavy: [true, true] });
});

test('BLUR-6 the hint names the gate that stops the cloud, or both', async () => {
  await fc.assert(fc.property(fc.constantFrom('narrow', 'steady', 'both', 'heavy'), fc.double({ min: 0.05, max: 4, noNaN: true }), fc.integer({ min: 1, max: 20 }), (level, w, m) => {
    const { place, speed } = GATES[level];
    const wide = place !== null && w > place;
    const fast = speed !== null && 0.5 / (w * m) > speed;
    expect(judge(level, { width: w, mass: m })).toBe(wide && fast ? 'neither' : wide ? 'wide' : fast ? 'fast' : 'won');
  }), { numRuns: 1000 });
});

test('BLUR-8 the bars mark what the gates allow only after a check', async () => {
  show();
  const play = await openLevel(en.game, 'both');
  const marks = () => play.picture().querySelectorAll('.blur-limit').length;
  expect(marks()).toBe(0);
  await play.verdict();
  expect(marks()).toBe(2);
  play.set('width', 1);
  expect(marks()).toBe(0);
});

test('BLUR-7 the lightest particle never wins level heavy', async () => {
  show();
  const play = await openLevel(en.game, 'heavy');
  play.set('mass', Number(play.dial('mass').min));
  expect(play.dial('mass').getAttribute('aria-valuetext')).toBe('1×');
  expect(await play.winsWith('width')).toBe(false);
  await fc.assert(fc.property(width, (w) => {
    expect(judge('heavy', { width: w, mass: 1 })).not.toBe('won');
  }), { numRuns: 1000 });
}, 20_000);

test('BLUR-A1 a narrower cloud always has a more blurred speed', async () => {
  await fc.assert(fc.property(width, fc.double({ min: 0.01, max: 0.999, noNaN: true }), mass, (w, squeeze, m) => {
    expect(blurOf(w * squeeze, m)).toBeGreaterThan(blurOf(w, m));
  }));
});
