import type { DaysToFall, JumpHeight, MoonFigures, Planets } from '../contract';

/**
 * NASA's Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html),
 * moons from NASA Space Place (https://spaceplace.nasa.gov/how-many-moons/en/).
 * Read on 2026-12-22.
 */
export const PLANETS: Planets = [
  { id: 'mercury', diameterKm: 4_879, dayHours: 4222.6, yearDays: 88.0, moons: 0, gravity: 3.7, solidGround: true },
  { id: 'venus', diameterKm: 12_104, dayHours: 2802.0, yearDays: 224.7, moons: 0, gravity: 8.9, solidGround: true },
  { id: 'earth', diameterKm: 12_756, dayHours: 24.0, yearDays: 365.2, moons: 1, gravity: 9.8, solidGround: true },
  { id: 'mars', diameterKm: 6_792, dayHours: 24.7, yearDays: 687.0, moons: 2, gravity: 3.7, solidGround: true },
  { id: 'jupiter', diameterKm: 142_984, dayHours: 9.9, yearDays: 4_331, moons: 115, gravity: 23.1, solidGround: false },
  { id: 'saturn', diameterKm: 120_536, dayHours: 10.7, yearDays: 10_747, moons: 293, gravity: 9.0, solidGround: false },
  { id: 'uranus', diameterKm: 51_118, dayHours: 17.2, yearDays: 30_589, moons: 29, gravity: 8.7, solidGround: false },
  { id: 'neptune', diameterKm: 49_528, dayHours: 16.1, yearDays: 59_800, moons: 16, gravity: 11.0, solidGround: false },
];

export const EARTH_DIAMETER_KM = 12_756;

/** From the same fact sheet, read on 2026-12-26. */
export const MOON: MoonFigures = { diameterKm: 3_475, distanceKm: 384_000 };
/** How many Earths fit into the gap between the two, from ground to ground. */
export const EARTHS_TO_THE_MOON = (MOON.distanceKm - (EARTH_DIAMETER_KM + MOON.diameterKm) / 2) / EARTH_DIAMETER_KM;

const JUMP_ON_EARTH_CM = 50;
const GRAVITY_ON_EARTH = 9.8;

export const jumpHeight: JumpHeight = (gravity) => (JUMP_ON_EARTH_CM * GRAVITY_ON_EARTH) / gravity;

/**
 * A fall straight into the Sun is half a trip around an ellipse as thin as a line, and half as long as the planet's own path is wide.
 * By Kepler's third law, a whole trip around that one takes the year times (1/2)^1.5.
 */
export const daysToFall: DaysToFall = (yearDays) => yearDays / (4 * Math.SQRT2);
