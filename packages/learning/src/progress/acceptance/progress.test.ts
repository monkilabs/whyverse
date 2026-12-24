// Acceptance tests for learning.progress. They prove what SPEC.md promises, through the
// unit's public interface (../src and ../contract), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID
// of the requirement it proves.
import * as fc from 'fast-check';
import { createProgress } from '../src';
import type { KeyValueStore, LevelRef, Stars } from '../contract';

const SITE = 'universe';
const moon: LevelRef = { chapter: 'solar-system', level: 'moon' };
const venus: LevelRef = { chapter: 'solar-system', level: 'venus' };
const chirp: LevelRef = { chapter: 'gravitational-waves', level: 'chirp' };

/** A browser's store whose content a test can look into. */
function browserStore(entries = new Map<string, string>()) {
  const store: KeyValueStore = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, String(value)),
    removeItem: (key) => void entries.delete(key),
  };
  return { store, entries };
}

const refuse = (): never => {
  throw new DOMException('The operation is insecure.', 'SecurityError');
};

describe('learning.progress', () => {
  it('PROG-1 has the stars of a finished level after the page is opened anew', () => {
    const { store } = browserStore();
    const before = createProgress(SITE, store);
    before.record(moon, 3);
    before.record(venus, 1);

    const after = createProgress(SITE, store);
    expect(after.starsFor(moon)).toBe(3);
    expect(after.starsFor(venus)).toBe(1);
    expect(after.starsFor(chirp)).toBe(0);
  });

  it('PROG-1 works with the store of a real browser', () => {
    window.localStorage.clear();
    createProgress(SITE, window.localStorage).record(moon, 2);
    expect(createProgress(SITE, window.localStorage).starsFor(moon)).toBe(2);
  });

  it('PROG-1 has the stars at once, and none for a level that is not finished', () => {
    const progress = createProgress(SITE, browserStore().store);
    expect(progress.starsFor(moon)).toBe(0);
    progress.record(moon, 2);
    expect(progress.starsFor(moon)).toBe(2);
    expect(progress.starsFor(venus)).toBe(0);
  });

  it('PROG-1 adds to what was finished on an earlier visit', () => {
    const { store } = browserStore();
    createProgress(SITE, store).record(moon, 3);
    createProgress(SITE, store).record(venus, 2);
    const third = createProgress(SITE, store);
    expect([third.starsFor(moon), third.starsFor(venus)]).toEqual([3, 2]);
  });

  it('PROG-2 keeps the better result, now and on the next visit', () => {
    const { store } = browserStore();
    const progress = createProgress(SITE, store);
    progress.record(moon, 3);
    progress.record(moon, 1);
    expect(progress.starsFor(moon)).toBe(3);
    expect(createProgress(SITE, store).starsFor(moon)).toBe(3);
  });

  it('PROG-2 takes a better result over a worse one', () => {
    const { store } = browserStore();
    const progress = createProgress(SITE, store);
    progress.record(moon, 1);
    progress.record(moon, 2);
    expect(progress.starsFor(moon)).toBe(2);
    expect(createProgress(SITE, store).starsFor(moon)).toBe(2);
  });

  const quiet = browserStore().store;
  it.each<[string, KeyValueStore | null]>([
    ['has no store', null],
    ['refuses everything', { getItem: refuse, setItem: refuse, removeItem: refuse }],
    ['refuses to read', { ...quiet, getItem: refuse }],
    ['refuses to write', { ...quiet, getItem: () => null, setItem: refuse }],
    ['refuses to delete', { ...browserStore().store, removeItem: refuse }],
  ])('PROG-3 keeps progress in the page when the browser %s', (_case, store) => {
    const progress = createProgress(SITE, store);
    expect(progress.starsFor(moon)).toBe(0);

    progress.record(moon, 2);
    progress.record(venus, 3);
    progress.record(moon, 1);
    expect(progress.starsFor(moon)).toBe(2);
    expect(progress.finishedLevels('solar-system')).toBe(2);

    progress.clear();
    expect(progress.starsFor(moon)).toBe(0);
    expect(progress.finishedLevels('solar-system')).toBe(0);
  });

  it('PROG-3 starts from nothing when what it stored was damaged, and works on', () => {
    const { store, entries } = browserStore();
    createProgress(SITE, store).record(moon, 3);
    expect(entries.size).toBeGreaterThan(0);
    for (const [key, value] of entries) entries.set(key, value.slice(0, -1) + '\u0000');

    const progress = createProgress(SITE, store);
    expect(progress.starsFor(moon)).toBe(0);
    progress.record(venus, 2);
    expect(progress.starsFor(venus)).toBe(2);
    expect(createProgress(SITE, store).starsFor(venus)).toBe(2);
  });

  it('PROG-3 never gives a number of stars that does not exist', () => {
    const { store, entries } = browserStore();
    createProgress(SITE, store).record(moon, 3);
    for (const [key, value] of entries) entries.set(key, value.replace(/\d/g, '7'));
    expect([0, 1, 2, 3]).toContain(createProgress(SITE, store).starsFor(moon));
  });

  it('PROG-3 does not fail on anything that may stand in the store', async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.string(), fc.json(), fc.constantFrom('null', '[]', '0', '""', '{}')), (junk) => {
        const progress = createProgress(SITE, { ...browserStore().store, getItem: () => junk });
        expect([0, 1, 2, 3]).toContain(progress.starsFor(moon));
        expect(progress.finishedLevels('solar-system')).toBeGreaterThanOrEqual(0);
        progress.record(moon, 3);
        expect(progress.starsFor(moon)).toBe(3);
      }),
    );
  });

  it('PROG-4 leaves no result in the page or in the browser after clearing', () => {
    const { store, entries } = browserStore();
    const progress = createProgress(SITE, store);
    progress.record(moon, 3);
    progress.record(chirp, 1);
    progress.clear();

    expect(progress.starsFor(moon)).toBe(0);
    expect(progress.starsFor(chirp)).toBe(0);
    expect(progress.finishedLevels('solar-system')).toBe(0);

    const left = JSON.stringify([...entries]);
    expect(left).not.toContain('moon');
    expect(left).not.toContain('chirp');
    const reopened = createProgress(SITE, store);
    expect([reopened.starsFor(moon), reopened.starsFor(chirp)]).toEqual([0, 0]);
  });

  it('PROG-4 leaves alone what is not its own, and can start again', () => {
    const { store, entries } = browserStore(new Map([['theme', 'dark']]));
    const progress = createProgress(SITE, store);
    progress.record(moon, 3);
    progress.clear();
    expect(entries.get('theme')).toBe('dark');
    progress.record(moon, 1);
    expect(progress.starsFor(moon)).toBe(1);
    expect(createProgress(SITE, store).starsFor(moon)).toBe(1);
  });

  it('PROG-5 tells everyone who listens once for each change, when it has happened', () => {
    const progress = createProgress(SITE, browserStore().store);
    const seen: number[] = [];
    const first = jest.fn(() => void seen.push(progress.starsFor(moon)));
    const second = jest.fn();
    progress.subscribe(first);
    progress.subscribe(second);

    progress.record(moon, 1);
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([1, 1]);
    progress.record(moon, 3);
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([2, 2]);
    progress.clear();
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([3, 3]);
    expect(seen).toEqual([1, 3, 0]);
  });

  it('PROG-5 tells nothing to those who stopped listening, and goes on telling the others', () => {
    const progress = createProgress(SITE, browserStore().store);
    const gone = jest.fn();
    const still = jest.fn();
    const stop = progress.subscribe(gone);
    progress.subscribe(still);

    stop();
    progress.record(moon, 2);
    progress.clear();
    expect(gone).not.toHaveBeenCalled();
    expect(still).toHaveBeenCalledTimes(2);
  });

  it('PROG-5 tells everyone, also when one of them stops listening at that moment', () => {
    const progress = createProgress(SITE, browserStore().store);
    const once = jest.fn(() => stop());
    const stop = progress.subscribe(once);
    const other = jest.fn();
    progress.subscribe(other);

    progress.record(moon, 1);
    progress.record(moon, 2);
    expect(once).toHaveBeenCalledTimes(1);
    expect(other).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['universe', 'chemistry'],
    ['universe', 'universe-kids'],
    ['universe-kids', 'universe'],
  ])('PROG-6 keeps %s and %s apart in the same browser', (one, other) => {
    const { store } = browserStore();
    const mine = createProgress(one, store);
    const theirs = createProgress(other, store);
    mine.record(moon, 3);
    expect(theirs.starsFor(moon)).toBe(0);
    expect(createProgress(other, store).starsFor(moon)).toBe(0);

    theirs.record(moon, 1);
    expect(createProgress(one, store).starsFor(moon)).toBe(3);
    theirs.clear();
    expect(mine.starsFor(moon)).toBe(3);
    expect(createProgress(one, store).starsFor(moon)).toBe(3);
    expect(createProgress(other, store).starsFor(moon)).toBe(0);
  });

  it('PROG-7 counts the finished levels of one chapter, each of them once', () => {
    const { store } = browserStore();
    const progress = createProgress(SITE, store);
    expect(progress.finishedLevels('solar-system')).toBe(0);
    progress.record(moon, 1);
    progress.record(moon, 3);
    progress.record(venus, 2);
    progress.record(chirp, 3);
    expect(progress.finishedLevels('solar-system')).toBe(2);
    expect(progress.finishedLevels('gravitational-waves')).toBe(1);
    expect(progress.finishedLevels('black-holes')).toBe(0);
    expect(createProgress(SITE, store).finishedLevels('solar-system')).toBe(2);
  });

  it('PROG-8 a new result in one tab keeps what another tab finished since', () => {
    const { store } = browserStore();
    const [one, other] = [createProgress(SITE, store), createProgress(SITE, store)];
    one.record(moon, 3);
    other.record(venus, 2);
    other.record(moon, 1);
    expect([other.starsFor(moon), other.starsFor(venus)]).toEqual([3, 2]);
    const third = createProgress(SITE, store);
    expect([third.starsFor(moon), third.starsFor(venus)]).toEqual([3, 2]);
  });

  it('PROG-8 a new result in one tab brings nothing back that was cleared in another', () => {
    const { store } = browserStore();
    const [one, other] = [createProgress(SITE, store), createProgress(SITE, store)];
    one.record(moon, 3);
    other.record(venus, 2);
    one.clear();
    other.record(chirp, 1);
    for (const progress of [other, createProgress(SITE, store)]) {
      expect([progress.starsFor(moon), progress.starsFor(venus), progress.starsFor(chirp)]).toEqual([0, 0, 1]);
    }
  });

  it('PROG-8 PROG-5 tells once when a result brings the news of another tab with it, better or not', () => {
    const { store } = browserStore();
    const [one, other] = [createProgress(SITE, store), createProgress(SITE, store)];
    const listener = jest.fn();
    other.subscribe(listener);
    one.record(moon, 3);
    other.record(moon, 1);
    expect(listener).toHaveBeenCalledTimes(1);
    other.record(moon, 2);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  // Names that are easy to mix up when they are joined, and one that every object already has.
  const NAMES = ['moon', 'a', 'b', 'a:b', 'b:a', 'a/b', 'a.b', 'constructor'];
  const level = fc.record({ chapter: fc.constantFrom(...NAMES), level: fc.constantFrom(...NAMES) });
  const step = fc.record({
    level,
    stars: fc.constantFrom<Stars>(1, 2, 3),
    openedAnew: fc.boolean(),
  });

  it('PROG-A1 a level has the most stars it ever got, after any series of results', async () => {
    await fc.assert(
      fc.property(fc.array(step, { maxLength: 40 }), (steps) => {
        const { store } = browserStore();
        const best = new Map<string, number>();
        let progress = createProgress(SITE, store);
        for (const { level: ref, stars, openedAnew } of steps) {
          progress.record(ref, stars);
          const key = JSON.stringify([ref.chapter, ref.level]);
          best.set(key, Math.max(best.get(key) ?? 0, stars));
          if (openedAnew) progress = createProgress(SITE, store);
        }
        for (const chapter of NAMES) {
          for (const name of NAMES) {
            const expected = best.get(JSON.stringify([chapter, name])) ?? 0;
            expect(progress.starsFor({ chapter, level: name })).toBe(expected);
          }
          const finished = [...best.keys()].filter((key) => JSON.parse(key)[0] === chapter).length;
          expect(progress.finishedLevels(chapter)).toBe(finished);
        }
      }),
    );
  });
});
