import type { CreateProgress, KeyValueStore, Stars } from '../contract';

type Saved = Record<string, Record<string, Stars>>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isStars = (value: unknown): value is Stars => value === 1 || value === 2 || value === 3;

/** Keeps what it can understand: another version of the site, or a person, may have written it. */
function parse(text: string): Saved {
  const data: unknown = JSON.parse(text);
  const saved: Saved = {};
  if (!isRecord(data)) return saved;
  for (const [chapter, levels] of Object.entries(data)) {
    if (!isRecord(levels)) continue;
    const kept = Object.entries(levels).filter((entry): entry is [string, Stars] => isStars(entry[1]));
    if (kept.length > 0) saved[chapter] = Object.fromEntries(kept);
  }
  return saved;
}

export const createProgress: CreateProgress = (site, store) => {
  const key = `progress:${site}`;
  const listeners = new Set<() => void>();

  // A browser may refuse storage at any call: in private windows, when it is
  // full, or by a setting. Progress then lives as long as this object.
  const attempt = <T>(action: (store: KeyValueStore) => T): T | null => {
    if (!store) return null;
    try {
      return action(store);
    } catch {
      return null;
    }
  };

  const read = () => attempt((s) => parse(s.getItem(key) ?? '{}'));
  let saved: Saved = read() ?? {};
  /** Whether the store took everything we know. If not, we know better than it does. */
  let kept = true;

  const tell = () => {
    for (const listener of [...listeners]) listener();
  };

  // Object.hasOwn, because a chapter or level could be called `constructor`.
  const starsFor = (chapter: string, level: string): Stars | 0 => {
    const levels = Object.hasOwn(saved, chapter) ? saved[chapter] : undefined;
    return levels && Object.hasOwn(levels, level) ? (levels[level] ?? 0) : 0;
  };

  return {
    record({ chapter, level }, stars) {
      const before = JSON.stringify(saved);
      // Another tab may have finished or cleared something since. Without this look, we would write our older results over its own.
      if (kept) saved = read() ?? saved;
      if (stars > starsFor(chapter, level)) {
        const levels = Object.hasOwn(saved, chapter) ? saved[chapter] : {};
        saved = { ...saved, [chapter]: { ...levels, [level]: stars } };
        kept = attempt((s) => (s.setItem(key, JSON.stringify(saved)), true)) ?? false;
      }
      if (JSON.stringify(saved) !== before) tell();
    },
    starsFor: ({ chapter, level }) => starsFor(chapter, level),
    finishedLevels: (chapter) => (Object.hasOwn(saved, chapter) ? Object.keys(saved[chapter] ?? {}).length : 0),
    clear() {
      const had = Object.keys(saved).length > 0;
      saved = {};
      kept = attempt((s) => (s.removeItem(key), true)) ?? false;
      if (had) tell();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
};
