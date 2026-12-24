// The public types of learning.progress. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports `createProgress`.

export type Stars = 1 | 2 | 3;

export interface LevelRef {
  chapter: string;
  level: string;
}

export interface Progress {
  record(level: LevelRef, stars: Stars): void;
  /** 0 while the level is not finished. */
  starsFor(level: LevelRef): Stars | 0;
  finishedLevels(chapter: string): number;
  clear(): void;
  /** Returns the function that stops listening. */
  subscribe(listener: () => void): () => void;
}

/** What `localStorage` offers. Any of them may throw. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** `store` is null where there is none, such as on the server. */
export type CreateProgress = (site: string, store: KeyValueStore | null) => Progress;
