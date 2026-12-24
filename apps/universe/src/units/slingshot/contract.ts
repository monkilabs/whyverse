// The public types of universe.slingshot. Kept when the code is rebuilt: change
// it together with SPEC.md. `src` exports `SlingshotGame`, `LEVELS`, `flyProbe`
// and `previewPath`.
import type { ReactElement } from 'react';
import type { Progress } from '@learning';

/** The map has its origin at the top left: x grows to the right, y downwards. */
export interface Point {
  x: number;
  y: number;
}

export type SlingshotBodyId = 'sun' | 'venus' | 'moon' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';

export type SlingshotLevelId = 'moon' | 'venus' | 'mars' | 'saturn' | 'neptune';

export interface SlingshotBody {
  id: SlingshotBodyId;
  /** A probe closer to the centre than this has hit it. */
  radius: number;
  /** How hard it pulls: the acceleration at distance d is `pull / d²`. 0 pulls nothing. */
  pull: number;
  /** Where its centre is `time` seconds after the launch. */
  at(time: number): Point;
}

export interface SlingshotLevel {
  id: SlingshotLevelId;
  size: { width: number; height: number };
  /** Where the probe starts. It is already free of Earth, which pulls nothing here. */
  launch: Point;
  /** The target is one of them. */
  bodies: readonly SlingshotBody[];
  /** The flight arrives within `reach` of the target's centre. `reach` is more than its radius. */
  target: { body: SlingshotBodyId; reach: number };
  /** The powers on offer, in whole numbers. */
  power: { min: number; max: number };
  par: number;
  /** Seconds. */
  maxTime: number;
}

export interface Aim {
  /** Whole degrees from 0 to 359: 0 points right, 90 points up. */
  angle: number;
  /** The speed at the start, in map units per second. */
  power: number;
}

export interface FlightPoint extends Point {
  time: number;
  speed: number;
}

export interface Flight {
  /** From the launch to the end, evenly spaced in time. The last point is where the flight ended. */
  path: readonly FlightPoint[];
  end: 'arrived' | 'crashed' | 'lost' | 'late';
  /** Set when it crashed. */
  hit?: SlingshotBodyId;
  stars: 0 | 1 | 2 | 3;
}

export type FlyProbe = (level: SlingshotLevel, aim: Aim) => Flight;

/** The first part of the path, for aiming. */
export type PreviewPath = (level: SlingshotLevel, aim: Aim) => readonly FlightPoint[];

export type SlingshotLevels = readonly [
  SlingshotLevel, SlingshotLevel, SlingshotLevel, SlingshotLevel, SlingshotLevel,
];

export interface SlingshotGameProps {
  progress: Progress;
  /** False when the visitor asked for no motion. */
  moving: boolean;
}

/**
 * Reads its texts from the `slingshot` part of the solar system chapter's texts.
 * Keeps its stars under the chapter `solar-system`.
 */
export type SlingshotGame = (props: SlingshotGameProps) => ReactElement;
