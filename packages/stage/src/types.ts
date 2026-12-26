import type { ComponentType, RefObject } from 'react';

export type Vec3 = [number, number, number];

/** The clock starts here: at 0 many things have not begun yet, and a scene that stands still shows just this moment. In seconds. */
export const START = 11;

/** What the visitor and the page do to the scene. Read in every frame, so it is not React state. */
export interface Controls {
  moving: boolean;
  /** Seconds the scene has been moving. */
  time: number;
  /** Radians the visitor turned the current thing since the last frame. All of its parts read the same number, and none changes it. */
  turned: number;
  /** Radians that no frame has seen yet. The next one makes them `turned`. */
  dragged: number;
  /** Where the pointer is, from -1 to 1. */
  pointer: { x: number; y: number };
  /** How often the visitor pressed the current thing, and how many seconds ago the last time was. */
  pokes: number;
  poked: number;
  /** The stop's own control, from 0 to 1. */
  dial: number;
  /** How far the wide view is there, from 0 to 1. The camera arrives halfway. The second half is for what comes into the picture then. */
  wide: number;
  /** Whether it is on its way there, or back. */
  widens: boolean;
}

export interface ThingProps {
  controls: RefObject<Controls>;
  /** The camera is at it. Only then the visitor's hand reaches it. */
  current: boolean;
  /** Its place in the world. Things draw themselves around the origin; some shaders need to know. */
  at: Vec3;
}

export interface SceneDef {
  Thing: ComponentType<ThingProps>;
  /** Its size. All that matters is how it compares with its neighbours. */
  radius: number;
  /** How much room it needs on the screen, in its own radii. 1 fits a ball. Too little, and it reaches into the words beside it (STAGE-9). */
  room?: number;
  /** Where the middle of what one sees is on the screen, in its own radii: how far to the right of its origin, and how far above it. */
  middle?: [number, number];
  /** From which side the camera looks at it. */
  from?: Vec3;
  /** Two colours for the sky behind it. */
  sky?: [string, string];
  /**
   * For a thing that has something far from it: how far the wide view reaches from its middle, in its own radii.
   * It is seen from the front, so what is far has to stand to the right of the thing, or above it where the picture is higher than wide (`isUpright`).
   */
  wide?: number;
  /** Its place. Left out, it stands in line after the one before. */
  at?: Vec3;
}

/** In the order of the stops. */
export type Scenes = Record<string, SceneDef>;

/** What is far behind everything: the real stars, or soft motes that drift. */
export type Backdrop = 'stars' | 'motes';

/** What a file of scenes exports. */
export interface SceneFile {
  default: Scenes;
  backdrop?: Backdrop;
}

export interface StageProps {
  /** Loads the scenes, and Three.js with them, after the page can be read. */
  load: () => Promise<SceneFile>;
  stop: string;
  moving: boolean;
  /** Something hides the whole picture, so there is nothing to draw for. */
  covered?: boolean;
  /** Names the picture for screen readers. */
  label: string;
  /** Shown until the 3D is ready, and where there is none. */
  still: string;
  /** From 0 to 1: the stop's own control. */
  dial?: number;
  /** Goes up by one each time the visitor presses the thing, on the stage or by a button. */
  pokes?: number;
  onPoke?: () => void;
  /** Shows the wide view of the thing, where it has one. */
  wide?: boolean;
  /** Tells whether there is a 3D picture. Until it hears of one, the page has only the still one. */
  onDrawn?: (drawn: boolean) => void;
}
