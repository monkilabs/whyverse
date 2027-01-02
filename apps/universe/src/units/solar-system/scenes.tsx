import { together, planet, star, specks, type Speck } from '@stage/things';
import type { Scenes, Vec3 } from '@stage';
import { EarthsInARow } from './scene/EarthsInARow';
import { Moon, MOON_ENDS } from './scene/Moon';
import { Pull } from './scene/Pull';
import { Voyager } from './scene/Voyager';

/** One day on the screen lasts about two minutes for Earth. Real days differ by a factor of 600, too much to show. */
const spinFor = (rotationHours: number) => 0.5 * (24 / rotationHours) ** 0.4;

/** Three astronauts' weeks in a few seconds: out from Earth, around the Moon and home. */
const TRIP = specks({
  count: 160,
  make: (random, i): Speck => ({ at: [i / 160, random(), 0], colour: i < 4 ? '#ffffff' : '#7fe3ff', size: i < 4 ? 0.09 : 0.035 }),
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float t = clamp(poked / 7.0, 0.0, 1.0) - p.x * 0.16;
      if (t < 0.0 || poked > 8.5 || wide > 0.0) { vTint.a = 0.0; return vec3(0.0); }
      vTint.a *= (1.0 - p.x) * clamp(8.5 - poked, 0.0, 1.0);
      float a = t * 6.2832;
      // A long thin loop: Earth sits in one end of it, the Moon in the other.
      return vec3(0.62 - 1.72 * cos(a), 0.18 * sin(a) + 0.24 - 0.24 * cos(a), 0.9 * sin(a) + 0.35);
    }`,
});

/** The four moons that Galileo saw, too close and too large. They come out when asked. Each has its distance, its number and the angle that puts it in front of Jupiter when the scene begins. */
const FOUR_MOONS = specks({
  count: 4,
  solid: true,
  make: (_, i) => ({ at: [[17.5, 20.5, 24, 28.5][i] ?? 18, i, [0.3, 0.1, 0, 0.1][i] ?? 0], colour: ['#f3d56b', '#d9d2c3', '#a99c8a', '#7a6f66'][i] ?? '#fff', size: [1.1, 0.95, 1.6, 1.45][i] ?? 1 }),
  move: /* glsl */ `
    vec3 move(vec3 p) {
      grow = clamp(poked * 1.4 - p.y * 0.35, 0.0, 1.0) * clamp(9.0 - poked, 0.0, 1.0);
      float a = time * 9.0 / pow(p.x, 1.25) + p.z;
      return vec3(cos(a) * p.x * 0.72, sin(a) * 1.4, sin(a) * p.x * 0.72);
    }`,
});

/** Voyager 1 left upwards, out of the plane in which the planets go around. So no planet stands before the Sun. */
const PROBE_AT: Vec3 = [3400, 950, 140];

// To scale with each other, in Earth radii. The Sun is the one that is not: it would be 109.
const scenes: Scenes = {
  sun: {
    Thing: star({
      radius: 16,
      colours: ['#7a1c02', '#ff8a14', '#fff0b0'],
      glow: ['#ffb866', '#fff1de'],
      activity: 0.85,
      reach: 3.4,
    }),
    radius: 16, room: 1.12, at: [0, 0, 0],
  },
  mercury: { Thing: planet({ map: 'mercury', relief: 2.7, radius: 0.383, spin: spinFor(1407.6), start: -1.2 }), radius: 0.383, at: [54, 0, 2] },
  venus: { Thing: planet({ map: 'venus', relief: 1.2, radius: 0.949, tilt: 177.4, spin: spinFor(5832.5), air: { colour: '#ffd9a0', amount: 0.55 } }), radius: 0.949, at: [64, 0.5, -2] },
  earth: {
    Thing: together(planet({ map: 'earth', home: true, relief: 2.4, radius: 1, tilt: 23.4, spin: spinFor(23.9), start: -3.05, air: { colour: '#5aa9ff', amount: 1 } }), Moon, TRIP, EarthsInARow),
    radius: 1, room: 1.05, wide: MOON_ENDS, at: [76, 0, 1],
  },
  mars: { Thing: planet({ map: 'mars', relief: 1.9, pale: 0.34, radius: 0.532, tilt: 25.2, spin: spinFor(24.6), start: -2.2, air: { colour: '#d9b48c', amount: 0.14 }, press: 'dust' }), radius: 0.532, at: [88, -0.5, -3] },
  jupiter: { Thing: together(planet({ map: 'jupiter', flows: 1, radius: 11.21, tilt: 3.1, spin: spinFor(9.9), start: -0.6 }), FOUR_MOONS), radius: 11.21, at: [130, 0, -10] },
  saturn: { Thing: planet({ map: 'saturn', flows: 0.5, rings: 'rings', radius: 9.45, tilt: 26.7, spin: spinFor(10.7), press: 'shatter' }), radius: 9.45, room: 1.93, at: [195, 2, 6] },
  uranus: { Thing: planet({ map: 'uranus', flows: 0.12, radius: 4.01, tilt: 97.8, spin: spinFor(17.2), air: { colour: '#b8f1ee', amount: 0.35 }, press: 'upright' }), radius: 4.01, at: [265, 4, 70] },
  neptune: { Thing: planet({ map: 'neptune', flows: 0.7, radius: 3.88, tilt: 28.3, spin: spinFor(16.1), air: { colour: '#5b8dff', amount: 0.5 } }), radius: 3.88, at: [325, -1, 130] },
  beyond: { Thing: Voyager, radius: 1.5, room: 1.26, middle: [0.14, -0.34], at: PROBE_AT, from: [0.9, 0.46, -0.13] },
  pull: { Thing: Pull, radius: 1, room: 1.08, middle: [0, 0], from: [0.1, 1, 0.72] },
};

export default scenes;
