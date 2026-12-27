// Acceptance tests for quantum.tunnelling. They prove what SPEC.md promises, through the unit's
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
import { judge, shareOf } from '../src/barrier';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

test('TUNNEL-1 the stops come in the order of the journey, and then the minigame', () => {
  const { wall, sun, needle, hand } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[wall, sun, needle, hand].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('TUNNEL-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

// The first two levels show one dial, and the spec doesn't tell where the other one stands.
test.each([['half', 'thick'], ['energy', 'energy']])('TUNNEL-3 level %s is not won as it opens, and can be won with its control', async (level, control) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  expect(await play.winsWith(control)).toBe(true);
}, 20_000);

test('TUNNEL-3 level rare is not won as it opens, and can be won with its controls', async () => {
  show();
  const play = await openLevel(en.game, 'rare');
  expect(await play.verdict()).not.toBe('won');
  play.set('thick', 0.8);
  play.set('energy', 0.5);
  expect(await play.verdict()).toBe('won');
});

/** The formula of the spec. */
function share(thick: number, energy: number): number {
  const kappa = 5.123 * Math.sqrt(1 - energy);
  return 1 / (1 + Math.sinh(kappa * thick) ** 2 / (4 * energy * (1 - energy)));
}
const thickness = fc.double({ min: 0, max: 5, noNaN: true });
const energies = fc.double({ min: 0.01, max: 0.99, noNaN: true });

test('TUNNEL-4 the share follows the exact formula', async () => {
  // By hand: κd is 3.6225, its sinh 18.70, and at half the height the rest is 1.
  expect(shareOf(1, 0.5)).toBeCloseTo(0.00285, 5);
  await fc.assert(fc.property(thickness, energies, (thick, energy) => {
    expect(shareOf(thick, energy)).toBeCloseTo(share(thick, energy), 9);
  }));
});

/** What the spec wants of a hundred electrons. */
const LIMITS = { half: [43, 57], energy: [16, 24], rare: [1, 1] } as const;
/** All settings that the two dials can make together, each with how many of a hundred get through. */
async function allSettings() {
  const play = await openLevel(en.game, 'rare');
  const places = (control: 'thick' | 'energy') => {
    const [min, max, step] = [play.dial(control).min, play.dial(control).max, play.dial(control).step].map(Number);
    return Array.from({ length: Math.round((max - min) / step) + 1 }, (_, place) => Number((min + place * step).toFixed(6)));
  };
  const settings = places('thick').flatMap((thick) => places('energy').map((energy) => ({ thick, energy, hundred: share(thick, energy) * 100 })));
  return { play, settings };
}

test('TUNNEL-5 for every setting of the dials, the verdict agrees with the number of whole electrons', async () => {
  show();
  const { settings } = await allSettings();
  for (const [level, [least, most]] of Object.entries(LIMITS)) {
    const seen = new Set<string>();
    for (const { thick, energy, hundred } of settings) {
      const whole = Math.round(hundred);
      const expected = whole < least ? 'few' : whole > most ? 'many' : 'won';
      seen.add(expected);
      const verdict = judge(level, { thick, energy });
      if (verdict !== expected) throw new Error(`${level}: ${thick} nm and ${energy} let ${hundred} of 100 through, which gives ${verdict} and not ${expected}`);
    }
    expect([...seen].sort()).toEqual(['few', 'many', 'won']);
  }
});

test('TUNNEL-5 the hint never disagrees with the number on the picture, however close it is', async () => {
  show();
  const { play, settings } = await allSettings();
  /** The setting that comes closest to a number of electrons, from one side of it. */
  const closest = (to: number, side: 'below' | 'above') =>
    settings.filter(({ hundred }) => (side === 'below' ? hundred < to : hundred > to)).sort((a, b) => Math.abs(a.hundred - to) - Math.abs(b.hundred - to))[0];
  for (const [to, side, number, verdict] of [[0.5, 'below', 0, 'few'], [1.5, 'above', 2, 'many'], [1.5, 'below', 1, 'won']] as const) {
    const { thick, energy } = closest(to, side);
    play.set('thick', thick);
    play.set('energy', energy);
    expect(await play.verdict()).toBe(verdict);
    expect(play.words()).toContain(`${number} of 100`);
  }
});

test('TUNNEL-6 level energy has only the dial for the energy', async () => {
  show();
  expect((await openLevel(en.game, 'energy')).dials()).toEqual(['energy']);
});

test('TUNNEL-7 how many got through is shown only after a check', async () => {
  show();
  const play = await openLevel(en.game, 'rare');
  for (const [thick, energy] of [[0.3, 0.5], [0.5, 0.8]]) {
    play.set('thick', thick);
    play.set('energy', energy);
    expect(play.words().join()).not.toMatch(/\d/);
    await play.verdict();
    expect(play.words()).toContain(`${Math.round(share(thick, energy) * 100)} of 100`);
  }
});

test('TUNNEL-A1 never more go through a thicker wall, and never fewer with more energy', async () => {
  await fc.assert(fc.property(thickness, thickness, energies, (one, two, energy) => {
    expect(shareOf(Math.max(one, two), energy)).toBeLessThanOrEqual(shareOf(Math.min(one, two), energy) + 1e-12);
  }));
  await fc.assert(fc.property(thickness, energies, energies, (thick, one, two) => {
    expect(shareOf(thick, Math.max(one, two))).toBeGreaterThanOrEqual(shareOf(thick, Math.min(one, two)) - 1e-12);
  }));
});

test('TUNNEL-A2 the share lies between 0 and 1', async () => {
  await fc.assert(fc.property(fc.double({ min: 0, max: 1000, noNaN: true }), energies, (thick, energy) => {
    expect(shareOf(thick, energy)).toBeGreaterThanOrEqual(0);
    expect(shareOf(thick, energy)).toBeLessThanOrEqual(1);
  }));
});
