// Acceptance tests for quantum.how-small. They prove what SPEC.md promises, through the unit's
// public interface (../contract and what it names in ../src, ../story and ../content), and they
// outlive the code: write them from the spec, without reading src/ or scenes.tsx. Each title
// starts with the ID of the requirement it proves.
import { act, screen } from '@testing-library/react';
import { installBrowser, messagesOf, playLevel, renderPage } from '@story/testing';
import { checkChapter, openLevel } from '@story/testing/chapter';
import sharedCs from '@story/content/cs.json';
import sharedEn from '@story/content/en.json';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import View from '../src';
import { judge, POWERS, THINGS } from '../src/zoom';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));

beforeEach(() => installBrowser());

test('SMALL-1 the stops come in the order of the journey, and then the minigame', () => {
  const { atoms, cloud, core, quarks, end } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[atoms, cloud, core, quarks, end].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('SMALL-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  // A placeholder that is broken in one language shows only on the page.
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
});

const WINS: Record<keyof typeof en.game.levels, Record<string, number>> = {
  cell: { power: 5 },
  virus: { power: 7 },
  atom: { power: 10 },
  core: { power: 14 },
};

test.each(Object.entries(WINS))('SMALL-3 level %s is not won as it opens, and can be won with its controls', async (level, settings) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  for (const [control, value] of Object.entries(settings)) play.set(control, value);
  expect(await play.verdict()).toBe('won');
});

/** A length in metres, read as a visitor reads it: "a tenth of a mm", "0,000 01 nm", "10 nanometrů". */
function metres(shown: string): number {
  const [, amount, unit] = /^(.+?)(?: of an?)?\s(m|cm|mm|nm|nanomet\p{L}+)$/u.exec(shown) ?? [];
  const words: Record<string, number> = {
    'a tenth': 0.1, 'a hundredth': 0.01, 'a thousandth': 0.001, 'a ten-thousandth': 0.0001,
    desetina: 0.1, setina: 0.01, tisícina: 0.001, desetitisícina: 0.0001,
  };
  const units: Record<string, number> = { m: 1, cm: 1e-2, mm: 1e-3 };
  return (words[amount] ?? Number(amount.replace(/\s/g, '').replace(',', '.'))) * (units[unit] ?? 1e-9);
}

test.each([
  { locale: 'en', site: siteEn, texts: en, shared: sharedEn, foreign: ',' },
  { locale: 'cs', site: siteCs, texts: cs, shared: sharedCs, foreign: '.' },
] as const)('SMALL-4 each of the 16 steps is ten times smaller, and says so in $locale', async ({ locale, site, texts, shared, foreign }) => {
  expect(POWERS).toEqual(Array.from({ length: 16 }, (_, step) => step));
  renderPage(<View />, locale, messagesOf(locale, site, texts));
  const play = await playLevel(texts.game.levels.cell.title, { start: shared.game.start, check: texts.game.check, won: shared.game.won });
  const dial = play.dial(texts.game.controls.power);
  expect([dial.min, dial.max, dial.step]).toEqual(['0', '15', '1']);
  for (const step of POWERS) {
    act(() => play.set(texts.game.controls.power, step));
    const shown = dial.getAttribute('aria-valuetext') ?? '';
    expect({ step, shown, is: metres(shown).toExponential(6) }).toEqual({ step, shown, is: (10 ** -step).toExponential(6) });
    expect(shown).not.toContain(foreign);
  }
});

const STEPS = { cell: 5, virus: 7, atom: 10, core: 14 };

test('SMALL-5 a cell, a virus, an atom and its core are at steps 5, 7, 10 and 14', () => {
  expect(Object.fromEntries(THINGS.map(({ id, power }) => [id, power]))).toMatchObject(STEPS);
  for (const [level, step] of Object.entries(STEPS)) expect(judge(level, { power: step })).toBe('won');
});

test('SMALL-6 too far away says closer, too close says back', () => {
  for (const [level, step] of Object.entries(STEPS)) {
    for (let power = 0; power <= 15; power += 1) {
      const expected = power < step ? 'closer' : power > step ? 'back' : 'won';
      expect({ level, power, verdict: judge(level, { power }) }).toEqual({ level, power, verdict: expected });
    }
  }
});

test('SMALL-7 the picture names what fills it only after a check, and nothing between an atom and its core', async () => {
  show();
  const play = await openLevel(en.game, 'core');
  const { cell, virus, atom, core } = en.game.picture;
  const names: [number, string[]][] = [[5, [cell]], [7, [virus]], [10, [atom]], [11, []], [12, []], [13, []], [14, [core]]];
  for (const [power, words] of names) {
    play.set('power', power);
    expect([power, play.words()]).toEqual([power, []]);
    await play.verdict();
    expect([power, play.words()]).toEqual([power, words]);
  }
});
