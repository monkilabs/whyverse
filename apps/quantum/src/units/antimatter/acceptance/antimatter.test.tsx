// Acceptance tests for quantum.antimatter. They prove what SPEC.md promises, through the unit's
// public interface (../contract and what it names in ../src, ../story and ../content), and they
// outlive the code: write them from the spec, without reading src/ or scenes.tsx. Each title
// starts with the ID of the requirement it proves.
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as fc from 'fast-check';
import { factsOf } from '@story/define';
import { installBrowser, messagesOf, renderPage } from '@story/testing';
import { checkChapter, openLevel } from '@story/testing/chapter';
import siteCs from '../../../content/cs.json';
import siteEn from '../../../content/en.json';
import type { Kind, Way } from '../contract';
import View from '../src';
import { judge, radiiOf, sideOf, TRACKS } from '../src/bend';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const LEVELS = ['speed', 'twin', 'plate', 'last'] as const;
const KINDS: Kind[] = ['electron', 'positron'];
const WAYS: Way[] = ['up', 'down'];
const show = () => renderPage(<View />, 'en', messagesOf('en', siteEn, en));
beforeEach(() => installBrowser());

test('ANTI-1 the stops come in the order of the journey, and then the minigame', () => {
  const { twin, meet, toponium, left, trap, higgs } = en.stops;
  show();
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    ...[twin, meet, toponium, left, trap, higgs].map((stop) => stop.name),
    en.game.title,
  ]);
});

test('ANTI-2 every fact passes the audit, every text exists in both languages, and what nobody knows says so', () => {
  expect(checkChapter(STORY, { en, cs })).toEqual([]);
  renderPage(<View />, 'cs', messagesOf('cs', siteCs, cs));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(cs.title);
  expect(factsOf(STORY).filter(({ certainty }) => certainty === 'open').map(({ id }) => id)).toEqual(['toponium-sure', 'left-why']);
});

/** The options on the bench now, by what the visitor reads. */
const optionsShown = () => screen.queryAllByRole('radio').map((radio) => radio.closest('label')?.textContent ?? radio.getAttribute('aria-label'));
async function choose(name: string) {
  await userEvent.click(screen.getByRole('radio', { name }));
}

test.each(LEVELS)('ANTI-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  show();
  const play = await openLevel(en.game, level);
  expect(await play.verdict()).not.toBe('won');
  const { kind, way, speed } = TRACKS[level]!;
  if (level !== 'speed') await choose(en.game.options[kind]);
  if (level === 'plate' || level === 'last') await choose(en.game.options[way]);
  play.set('speed', speed);
  expect(await play.verdict()).toBe('won');
}, 20_000);

test('ANTI-4 each level shows only its own controls', async () => {
  show();
  const { electron, positron, up, down } = en.game.options;
  for (const [level, options] of [['speed', []], ['twin', [electron, positron]], ['plate', [electron, positron, up, down]], ['last', [electron, positron, up, down]]] as const) {
    const play = await openLevel(en.game, level);
    expect(play.dials()).toEqual(['speed']);
    expect([level, optionsShown()]).toEqual([level, options]);
  }
}, 20_000);

test('ANTI-5 the particle and the way decide the side', () => {
  expect(KINDS.flatMap((kind) => WAYS.map((way) => sideOf(kind, way)))).toEqual([1, -1, -1, 1]);
});

const speeds = fc.double({ min: 2, max: 10, noNaN: true });
test('ANTI-6 faster means straighter, and the plate slows the half behind it', () => {
  fc.assert(fc.property(fc.constantFrom(...KINDS), fc.constantFrom(...WAYS), speeds, (kind, way, speed) => {
    const [free, slowed] = [radiiOf({ kind, way, speed, plate: false }), radiiOf({ kind, way, speed, plate: true })];
    expect(free).toEqual({ upper: speed, lower: speed });
    const [before, behind] = way === 'up' ? [slowed.lower, slowed.upper] : [slowed.upper, slowed.lower];
    expect(before).toBe(speed);
    expect(behind).toBeCloseTo(speed * 0.55, 9);
  }));
});

test('ANTI-7 the verdict follows from the side, then the plate, then the speed', () => {
  for (const level of LEVELS)
    for (const kind of KINDS)
      for (const way of WAYS)
        for (let speed = 2; speed <= 10; speed += 0.5) {
          const seen = TRACKS[level]!;
          const expected =
            sideOf(kind, way) !== sideOf(seen.kind, seen.way) ? 'side'
            : way !== seen.way ? 'plate'
            : Math.abs(speed - seen.speed) <= 0.5 ? 'won'
            : speed < seen.speed ? 'slow' : 'fast';
          expect([level, kind, way, speed, judge(level, { kind, way, speed })]).toEqual([level, kind, way, speed, expected]);
        }
});

test('ANTI-A1 a bend alone never tells an electron from a positron', () => {
  for (const way of WAYS) expect(sideOf('electron', way)).toBe(sideOf('positron', way === 'up' ? 'down' : 'up'));
});
