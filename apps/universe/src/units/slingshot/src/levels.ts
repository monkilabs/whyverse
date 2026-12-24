import type { Point, SlingshotBody, SlingshotBodyId, SlingshotLevels } from '../contract';

const still = (x: number, y: number) => (): Point => ({ x, y });

/** Around `centre`, the way planets go round the Sun seen from above its north: against the clock. */
const circling = (centre: Point, radius: number, startAngle: number, period: number) => (time: number): Point => {
  const angle = (startAngle * Math.PI) / 180 + (2 * Math.PI * time) / period;
  return { x: centre.x + Math.cos(angle) * radius, y: centre.y - Math.sin(angle) * radius };
};

const body = (id: SlingshotBodyId, radius: number, pull: number, at: SlingshotBody['at']): SlingshotBody => ({ id, radius, pull, at });

const SIZE = { width: 1000, height: 600 };

const MARS_SUN: Point = { x: 420, y: 300 };
const JUPITER_SUN: Point = { x: 70, y: 330 };
const TOUR_SUN: Point = { x: 60, y: 540 };

/** Tuned with `scripts/slingshot-levels.ts`, which prints how many aims win each one. */
export const LEVELS: SlingshotLevels = [
  {
    id: 'moon',
    size: SIZE,
    launch: { x: 130, y: 400 },
    bodies: [body('moon', 26, 0, still(820, 180))],
    target: { body: 'moon', reach: 52 },
    power: { min: 40, max: 200 },
    par: 120,
    maxTime: 20,
  },
  {
    id: 'venus',
    size: SIZE,
    launch: { x: 110, y: 300 },
    bodies: [body('sun', 50, 2_400_000, still(470, 300)), body('venus', 20, 60_000, still(860, 300))],
    target: { body: 'venus', reach: 44 },
    power: { min: 60, max: 260 },
    par: 150,
    maxTime: 20,
  },
  {
    id: 'mars',
    size: SIZE,
    launch: { x: 540, y: 300 },
    bodies: [
      body('sun', 40, 1_200_000, still(MARS_SUN.x, MARS_SUN.y)),
      body('mars', 14, 20_000, circling(MARS_SUN, 265, 40, 16)),
    ],
    target: { body: 'mars', reach: 36 },
    power: { min: 60, max: 260 },
    par: 150,
    maxTime: 20,
  },
  {
    // At full power, Sun and probe together have too little energy for Saturn's
    // orbit: at most sqrt(2 · pull · (1/launch − 1/reach)). Only Jupiter can add some.
    id: 'saturn',
    size: { width: 1000, height: 640 },
    launch: { x: 210, y: 506 },
    bodies: [
      body('sun', 44, 2_600_000, still(JUPITER_SUN.x, JUPITER_SUN.y)),
      body('jupiter', 30, 910_000, circling(JUPITER_SUN, 430, -35, 22.9)),
      body('saturn', 24, 100_000, circling(JUPITER_SUN, 800, -2, 128)),
    ],
    target: { body: 'saturn', reach: 62 },
    power: { min: 60, max: 126 },
    par: 112,
    maxTime: 24,
  },
  {
    id: 'neptune',
    size: { width: 1080, height: 600 },
    launch: { x: 170, y: 527 },
    bodies: [
      body('sun', 40, 2_200_000, still(TOUR_SUN.x, TOUR_SUN.y)),
      body('jupiter', 26, 1_200_000, circling(TOUR_SUN, 330, -1, 20)),
      body('saturn', 22, 390_000, circling(TOUR_SUN, 560, 22, 56.5)),
      body('uranus', 18, 200_000, circling(TOUR_SUN, 760, 19, 95)),
      body('neptune', 18, 60_000, circling(TOUR_SUN, 960, 15.6, 208)),
    ],
    target: { body: 'neptune', reach: 72 },
    power: { min: 60, max: 186 },
    par: 172,
    maxTime: 28,
  },
];
