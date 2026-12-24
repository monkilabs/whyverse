// The public types of learning.minigame. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports `MinigameFrame`.
import type { ReactElement, ReactNode } from 'react';
import type { Progress, Stars } from '../progress/contract';

export interface MinigameLevel {
  id: string;
  title: string;
  /** What to do, in a sentence or two. */
  goal: string;
  /** What the level shows about the real world, told after winning. */
  takeaway: string;
}

export type LevelResult = { outcome: 'won'; stars: Stars } | { outcome: 'missed'; reason: string };

/** What the frame hands to the minigame to draw its play area with. */
export interface PlayArea {
  level: MinigameLevel;
  /** 1 for the first try of a level, then 2, 3, … */
  attempt: number;
  report(result: LevelResult): void;
}

export interface MinigameLabels {
  start: string;
  /** Names the list of levels for screen readers. */
  levels: string;
  next: string;
  /** After a miss. */
  retry: string;
  /** After a win: play the same level again. */
  again: string;
  won: string;
  missed: string;
  /** The last level is won. */
  finished: string;
  /** "2 of 3 stars" */
  stars: (stars: Stars) => string;
}

export interface MinigameFrameProps {
  /** The chapter's ID in the visitor's progress. */
  chapter: string;
  levels: readonly [MinigameLevel, ...MinigameLevel[]];
  progress: Progress;
  labels: MinigameLabels;
  children: (area: PlayArea) => ReactNode;
}

export type MinigameFrame = (props: MinigameFrameProps) => ReactElement;
