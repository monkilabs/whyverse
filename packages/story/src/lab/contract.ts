import type { ComponentType } from 'react';
import type { Progress } from '@learning';

/** What a chapter gives to its minigame. */
export interface GameProps {
  progress: Progress;
  moving: boolean;
}

/** What the visitor has set: a number for a dial, the ID of an option for a choice. */
export type Settings = Readonly<Record<string, number | string>>;

export type LabControl =
  | { id: string; kind: 'dial'; min: number; max: number; step: number }
  /** A dial that clicks through these values, from low to high. */
  | { id: string; kind: 'clicks'; of: readonly [number, ...number[]] }
  | { id: string; kind: 'choice'; options: readonly [string, ...string[]] };

export interface LabLevel {
  id: string;
  /** Where the controls stand at first. It wins no level. */
  start: Settings;
  /** The controls this level uses, by ID. Left out: all of them. */
  uses?: readonly string[];
}

/** `won`, or the ID of a hint that tells which way to go. */
export type Verdict = 'won' | (string & {});

/** Pure: the same level and settings always give the same verdict. */
export type Judge = (level: string, settings: Settings) => Verdict;

export interface PictureProps {
  level: string;
  settings: Settings;
  moving: boolean;
  /** Goes up by one with each check, so that a picture can show what happens. */
  tries: number;
  /** The last check, until the visitor changes something. */
  verdict: Verdict | null;
  /** Lets the visitor set something in the picture itself. */
  onSet(id: string, value: number | string): void;
}

export interface LabGameProps extends GameProps {
  chapter: string;
  controls: readonly LabControl[];
  levels: readonly [LabLevel, ...LabLevel[]];
  judge: Judge;
  Picture: ComponentType<PictureProps>;
}
