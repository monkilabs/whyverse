import type { ComponentType } from 'react';
import type { Fact, Progress } from '@learning';
import type { StageProps } from '@stage';

/**
 * How a piece of text looks on the page. Each one has its own shape of text in the catalogs:
 * - `plain`, `shout`, `note`, `aside`, `arc`: one text
 * - `number`: `number` and `text`
 * - `question`, `pin`: `front` and `back`
 * - `warn`: `title` and `text`
 * - `why`: `title` and `text`. The root of the stop, explained in a few sentences that nobody has to open. Every stop has one.
 * - `steps`: `1`, `2`, `3`, …
 */
export type Style = 'plain' | 'shout' | 'note' | 'aside' | 'arc' | 'number' | 'question' | 'pin' | 'warn' | 'why' | 'steps';

export type Side = 'left' | 'right';

export interface Piece {
  fact: Fact;
  style: Style;
  side: Side;
  /** Pins only: where on the picture, in the thing's own radii from its middle. */
  spot?: [number, number];
  /** Questions only: the answer has a button that shows the wide view of the stop's thing. What it says is in the texts, under `stops.<stop>.wide`. */
  wide?: true;
  /** The day it was found, done or announced. The page marks it as new for two years from then. */
  found?: string;
}

/** A small fact for whoever wants more. Its text has a `title` and a `text`. */
export type Detail = Pick<Piece, 'fact' | 'found'>;

export interface Stop {
  id: string;
  pieces: readonly Piece[];
  /** What a button at the end of the stop opens. */
  more?: readonly Detail[];
  /**
   * What the visitor can do with the picture: press it, or move a dial that starts somewhere.
   * A press `lasts` so many seconds. What has been done can't be done until it is over, unless each press does something new: `again`.
   */
  toy?: { kind: 'press'; lasts: number; again?: true } | { kind: 'dial'; start: number };
  /** Something of its own for this stop, after its left pieces. */
  Extra?: ComponentType;
}

export interface GameProps {
  progress: Progress;
  moving: boolean;
}

export interface Story {
  /** The chapter's ID in the address, in the texts and in the visitor's progress. */
  id: string;
  stops: readonly [Stop, ...Stop[]];
  /** The fact next to the minigame. */
  gameFact: Fact;
}

export interface ChapterProps {
  /** The site's name in the visitor's progress. */
  site: string;
  story: Story;
  load: StageProps['load'];
  Game: ComponentType<GameProps>;
  /** Shown at the end: the next chapter, with its question and its picture where there are any. */
  next?: { href: string; title: string; question?: string; picture?: string } | undefined;
}

/** A whole chapter, ready to be put on a page. */
export type ChapterView = ComponentType<Pick<ChapterProps, 'next'>>;

/** The names of the stops of each chapter, in their order, by the chapter's ID. */
export type StopNames = Readonly<Record<string, readonly { id: string; name: string }[]>>;

/** A chapter as the home page and the site's frame need it. */
export interface ChapterEntry {
  id: string;
  /** The levels of its minigame, for counting stars. */
  levels: readonly string[];
  /** The stop whose picture stands for the chapter. `make-stills.mjs` photographs it a second time, in the wide shape of a door. */
  cover: string;
}
