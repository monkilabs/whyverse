// The public types of universe.solar-system. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/planets` exports `PLANETS`, `jumpHeight`, `daysToFall`, `MOON` and `EARTHS_TO_THE_MOON`.
export type PlanetId = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';

/** From NASA's Planetary Fact Sheet; moons from NASA Space Place. */
export interface Planet {
  id: PlanetId;
  diameterKm: number;
  /** From one noon to the next, in hours. */
  dayHours: number;
  yearDays: number;
  moons: number;
  /** m/s², at the surface or the cloud tops. */
  gravity: number;
  solidGround: boolean;
}

/** Outwards from the Sun. */
export type Planets = readonly Planet[];

/** The Moon as the fact sheet has it. The distance is the average one, from the middle of Earth to the middle of the Moon. */
export interface MoonFigures {
  diameterKm: number;
  distanceKm: number;
}

/** How high a jump gets, in cm, that reaches 50 cm on Earth, for a gravity in m/s². */
export type JumpHeight = (gravity: number) => number;

/** How many days a planet falls until it reaches the Sun, when it stops on its way around it. It gets the length of its year in days. */
export type DaysToFall = (yearDays: number) => number;
