// Acceptance tests for universe.gravitational-waves. They prove what SPEC.md promises,
// through the unit's public interface (../src, ../story and ../contract), and they outlive
// the code: write them from the spec, without reading src/. Each title starts with the ID of
// the requirement it proves.
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as fc from 'fast-check';
import { checkChapter } from '@story/testing/chapter';
import { checkIt, headingsOnPage, levelsOnPage, openChapter, openLevel, playToWin } from '../../../testing';
import type { ChirpLevel, Pair } from '../contract';
import View from '../src';
import { LEVELS, chirp, heard, judge } from '../src/chirp';
import { STORY } from '../story';
import cs from '../content/cs.json';
import en from '../content/en.json';

const TEXTS = { en, cs };
const IDS = ['first', 'light', 'quiet', 'noise'] as const;
const hiddenIn = (level: string) => (LEVELS as Readonly<Record<string, ChirpLevel>>)[level]!;

const MOMENTS = 6_000;
const mass = fc.double({ min: 10, max: 100, noNaN: true });
const near = fc.double({ min: 1, max: 10, noNaN: true });

/** A wave as its swings: from one zero to the next, how long each took and how far it went. */
function swingsOf(pair: Pair) {
  const wave = Array.from({ length: MOMENTS + 1 }, (_, index) => chirp(pair, index / MOMENTS));
  const peak = Math.max(...wave.map(Math.abs));
  const crash = wave.findIndex((value) => Math.abs(value) === peak);
  const swings: { from: number; to: number; high: number }[] = [];
  let from = 0;
  for (let i = 1; i <= MOMENTS; i += 1) {
    if (Math.sign(wave[i]!) === Math.sign(wave[from + 1] ?? 0)) continue;
    swings.push({ from, to: i, high: Math.max(...wave.slice(from, i).map(Math.abs)) });
    from = i;
  }
  return { wave, peak, crash, swings, before: swings.filter(({ to }) => to <= crash) };
}

test.each(['en', 'cs'] as const)('WAVE-1 goes from the ripples to the detector in space (%s)', (locale) => {
  openChapter(View, TEXTS, locale);
  const { stops, game } = TEXTS[locale];
  expect(headingsOnPage()).toEqual([...[stops.ripple, stops.pair, stops.ligo, stops.catch, stops.pulsars, stops.lisa].map(({ name }) => name), game.title]);
});

test('WAVE-2 every fact passes the audit, and every text exists in both languages', () => {
  expect(checkChapter(STORY, TEXTS)).toEqual([]);
});

test('WAVE-3 the minigame has these four levels', () => {
  openChapter(View, TEXTS);
  expect(levelsOnPage()).toEqual(IDS.map((level) => en.game.levels[level].title));
});

test.each(IDS)('WAVE-3 level %s is not won as it opens, and can be won with its controls', async (level) => {
  openChapter(View, TEXTS);
  const { mass, near } = hiddenIn(level);
  const { untouched, set } = await playToWin(level, en.game, judge, { hidden: { mass, near } });
  expect(untouched.won).toBe(false);
  expect(Object.values(en.game.hints)).toContain(untouched.says);
  expect(set.won).toBe(true);
});

describe('the chirp', () => {
  test.each([10, 20, 44, 60, 100])('WAVE-4 of %i Suns gets faster and louder until the crash, and is nearly silent a tenth of the time later', (heavy) => {
    const { wave, peak, crash, before } = swingsOf({ mass: heavy, near: 5 });
    expect(before.length).toBeGreaterThan(2);
    before.slice(1).forEach(({ from, to, high }, index) => {
      const last = before[index]!;
      // The first swing may have begun before the first moment. Each end is a sample off at most.
      if (index > 0) expect(to - from).toBeLessThanOrEqual(last.to - last.from + 2);
      expect(high).toBeGreaterThan(last.high);
    });
    const [early, late] = [before[1]!, before.at(-1)!];
    expect(late.to - late.from).toBeLessThan((early.to - early.from) / 1.5);

    // A tenth of the time shown after the crash, and all the time from then on.
    const rest = wave.slice(crash + MOMENTS / 10);
    expect(rest.length).toBeGreaterThan(0);
    expect(Math.max(...rest.map(Math.abs))).toBeLessThan(peak / 10);
  });

  test('WAVE-5 of two pairs, the lighter one makes the higher tone', async () => {
    await fc.assert(
      fc.property(mass, mass, near, (one, other, close) => {
        const [light, heavy] = [Math.min(one, other), Math.max(one, other)];
        fc.pre(heavy / light > 1.2);
        // More swings in the same time are a higher tone.
        expect(swingsOf({ mass: light, near: close }).before.length).toBeGreaterThan(swingsOf({ mass: heavy, near: close }).before.length);
      }),
      { numRuns: 50 },
    );
  });

  test('WAVE-6 a near pair is louder, and its tone is the same', async () => {
    await fc.assert(
      fc.property(mass, near, near, (heavy, one, other) => {
        fc.pre(Math.abs(one - other) > 0.1);
        const [far, close] = [swingsOf({ mass: heavy, near: Math.min(one, other) }), swingsOf({ mass: heavy, near: Math.max(one, other) })];
        expect(close.peak).toBeGreaterThan(far.peak);
        expect(close.swings.map(({ to }) => to)).toEqual(far.swings.map(({ to }) => to));
      }),
      { numRuns: 50 },
    );
  });
});

describe('the verdicts', () => {
  test.each(IDS)('WAVE-7 level %s wants the mass within 7% and the nearness within 20%', (level) => {
    const hidden = hiddenIn(level);
    const verdict = (byMass: number, byNear: number) => judge(level, { mass: hidden.mass * byMass, near: hidden.near * byNear });
    for (const byMass of [0.935, 1, 1.065]) {
      for (const byNear of [0.81, 1, 1.19]) expect(verdict(byMass, byNear)).toBe('won');
      expect(verdict(byMass, 0.79)).toBe('louder');
      expect(verdict(byMass, 1.21)).toBe('quieter');
    }
    // A wrong mass comes first, whatever the nearness. The hint is the way to go.
    for (const byNear of [0.5, 1, 1.5]) {
      expect(verdict(0.925, byNear)).toBe('heavier');
      expect(verdict(1.075, byNear)).toBe('lighter');
    }
  });

  test('WAVE-7 the same holds wherever the dials stand', async () => {
    await fc.assert(
      fc.property(fc.constantFrom(...IDS), mass, near, (level, heavy, close) => {
        const hidden = hiddenIn(level);
        const [byMass, byNear] = [heavy / hidden.mass, close / hidden.near];
        fc.pre([0.93, 1.07].every((edge) => Math.abs(byMass - edge) > 1e-4) && [0.8, 1.2].every((edge) => Math.abs(byNear - edge) > 1e-4));
        const loudness = byNear < 0.8 ? 'louder' : byNear > 1.2 ? 'quieter' : 'won';
        expect(judge(level, { mass: heavy, near: close })).toBe(byMass < 0.93 ? 'heavier' : byMass > 1.07 ? 'lighter' : loudness);
      }),
      { numRuns: 1000 },
    );
  });
});

describe('what the detector wrote down', () => {
  const moments = Array.from({ length: 501 }, (_, index) => index / 500);

  test.each(IDS)('WAVE-8 of level %s is the same on every visit', (level) => {
    const first = moments.map((moment) => heard(level, moment));
    expect(moments.map((moment) => heard(level, moment))).toEqual(first);
    // Another visit loads the page anew, and may ask for the moments in another order.
    jest.isolateModules(() => {
      const again = require('../src/chirp') as { heard: typeof heard };
      expect([...moments].reverse().map((moment) => again.heard(level, moment))).toEqual([...first].reverse());
    });
  });

  test('WAVE-8 is exactly the chirp of the hidden pair in the levels without a rumble', () => {
    const silent = IDS.filter((level) => hiddenIn(level).noise === 0);
    expect(silent).toEqual(['first', 'light', 'quiet']);
    for (const level of silent) {
      const { mass, near } = hiddenIn(level);
      expect(moments.map((moment) => heard(level, moment))).toEqual(moments.map((moment) => chirp({ mass, near }, moment)));
    }
    const { mass, near } = hiddenIn('noise');
    expect(moments.map((moment) => heard('noise', moment))).not.toEqual(moments.map((moment) => chirp({ mass, near }, moment)));
  });
});

describe('the sound', () => {
  /** What the loudspeaker was asked for, in order. jsdom has none, so this one only listens. */
  let asked: { what: string; given: unknown }[] = [];

  interface Samples { getChannelData(channel: number): Float32Array }
  const samplesFor = (_channels: number, length: number, sampleRate: number) => {
    const samples = new Float32Array(length);
    return { length: samples.length, sampleRate, duration: length / sampleRate, getChannelData: () => samples, copyToChannel: (from: Float32Array) => samples.set(from) };
  };

  /** Any part of the browser's sound system: every method is there, and gives another part. */
  function part(name: string, own: Record<string, unknown> = {}): object {
    const parts = new Map<PropertyKey, unknown>(Object.entries(own));
    return new Proxy(function () {}, {
      get(_, key) {
        if (typeof key === 'symbol' || key === 'then') return undefined;
        if (!parts.has(key)) parts.set(key, part(key));
        return parts.get(key);
      },
      set(_, key, given) {
        parts.set(key, given);
        asked.push({ what: `${name}.${String(key)}`, given });
        return true;
      },
      apply(_, _this, given) {
        asked.push({ what: name, given });
        return part(name);
      },
      construct: () => part(name, own),
    });
  }
  const isPlaying = () => asked.some(({ what }) => what === 'start' || what === 'play');
  const isSamples = (given: unknown): given is Samples => typeof (given as Samples | null)?.getChannelData === 'function' && (given as Samples).getChannelData(0) instanceof Float32Array;
  /** Everything that was asked for since the last time, as text. */
  const heardNow = () => {
    const now = asked.map(({ what, given }) => `${what} ${isSamples(given) ? given.getChannelData(0).join() : JSON.stringify(given, (_, value: unknown) => (typeof value === 'function' ? undefined : value))}`);
    asked = [];
    return now.join('\n');
  };

  beforeEach(() => {
    asked = [];
    const context = part('AudioContext', { currentTime: 0, sampleRate: 8_000, state: 'running', createBuffer: samplesFor });
    Object.assign(window, { AudioContext: context });
  });
  afterEach(() => void Reflect.deleteProperty(window, 'AudioContext'));

  const listen = () => userEvent.click(screen.getByRole('button', { name: en.game.picture.listen }));

  test('WAVE-9 plays when the visitor presses for it, and never by itself', async () => {
    openChapter(View, TEXTS);
    const play = await openLevel('first', en.game);
    act(() => play.set(en.game.controls.mass, 40));
    await checkIt(play);
    expect(isPlaying()).toBe(false);
    await listen();
    expect(isPlaying()).toBe(true);
  });

  test('WAVE-9 plays both waves: the measured one and the one of the visitor', async () => {
    openChapter(View, TEXTS);
    /** What a press plays in a level, with this mass set. */
    const soundOf = async (level: string, mine: number) => {
      const play = await openLevel(level, en.game);
      act(() => play.set(en.game.controls.mass, mine));
      heardNow();
      await listen();
      return heardNow();
    };
    const sound = await soundOf('first', 40);
    expect(await soundOf('first', 40)).toBe(sound);
    expect(await soundOf('first', 80)).not.toBe(sound);
    // The same wave of the visitor, and another one from the detector.
    expect(await soundOf('light', 40)).not.toBe(sound);
  });
});
