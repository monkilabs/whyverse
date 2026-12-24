// Acceptance tests for universe.slingshot: the flight and the levels. They prove what
// SPEC.md promises, through the unit's public interface (../src and ../contract), and
// they outlive the code: write them from the spec, without reading src/. Each title
// starts with the ID of the requirement it proves.
import * as fc from 'fast-check';
import { LEVELS, flyProbe, previewPath } from '../src';
import type { Aim, Flight, FlightPoint, Point, SlingshotBody, SlingshotLevel } from '../contract';

// Some requirements hold for every aim of a level, so their tests fly thousands of probes.
jest.setTimeout(180_000);

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const lastOf = (flight: Flight): FlightPoint => flight.path[flight.path.length - 1]!;
const still = (point: Point) => () => point;

const body = (overrides: Partial<SlingshotBody>): SlingshotBody => ({
  id: 'mars', radius: 10, pull: 0, at: still({ x: 400, y: 300 }), ...overrides,
});

const LAUNCH = { x: 100, y: 300 };

/** An empty map with its target, the Moon, in the corner, where few flights go. */
const space = (
  others: readonly SlingshotBody[],
  { moonAt = still({ x: 795, y: 5 }), reach = 4, ...overrides }: Partial<SlingshotLevel> & {
    moonAt?: SlingshotBody['at'];
    reach?: number;
  } = {},
): SlingshotLevel => ({
  id: 'moon',
  size: { width: 800, height: 600 },
  launch: LAUNCH,
  bodies: [body({ id: 'moon', radius: 2, at: moonAt }), ...others],
  target: { body: 'moon', reach },
  power: { min: 1, max: 400 },
  par: 100,
  maxTime: 20,
  ...overrides,
});

const inside = ({ size }: SlingshotLevel, { x, y }: Point) =>
  x >= 0 && x <= size.width && y >= 0 && y <= size.height;

/** The level's target, with its place at that time. */
const targetAt = (level: SlingshotLevel, time: number) =>
  level.bodies.find(({ id }) => id === level.target.body)!.at(time);

/** Every aim the level offers; the powers in the order given. */
function* aimsOf(level: SlingshotLevel, powers = powersOf(level)): Generator<Aim> {
  for (const power of powers) {
    for (let angle = 0; angle < 360; angle += 1) yield { angle, power };
  }
}
const powersOf = ({ power }: SlingshotLevel) =>
  Array.from({ length: power.max - power.min + 1 }, (_, index) => power.min + index);

function firstAims(
  level: SlingshotLevel,
  count: number,
  fits: (flight: Flight) => boolean,
  powers = powersOf(level),
): Aim[] {
  const found: Aim[] = [];
  for (const aim of aimsOf(level, powers)) {
    if (fits(flyProbe(level, aim))) found.push(aim);
    if (found.length === count) break;
  }
  return found;
}

/** The first twelve aims that win a level, looked for from its par outwards, where they are likely. */
const wins = new Map<SlingshotLevel, Aim[]>();
function winsOf(level: SlingshotLevel): Aim[] {
  const nearPar = powersOf(level).sort((a, b) => Math.abs(a - level.par) - Math.abs(b - level.par));
  const found =
    wins.get(level) ?? firstAims(level, 12, ({ end, stars }) => end === 'arrived' && stars > 0, nearPar);
  wins.set(level, found);
  return found;
}

/**
 * The path by Newton's law, worked out here with a method of its own (Runge-Kutta, in
 * steps of half a millisecond), at the times of the given points.
 */
function pathByNewton(level: SlingshotLevel, aim: Aim, times: readonly number[]): FlightPoint[] {
  const pullAt = (time: number, x: number, y: number) =>
    level.bodies.reduce(
      (sum, planet) => {
        const centre = planet.at(time);
        const dx = centre.x - x;
        const dy = centre.y - y;
        const d = Math.hypot(dx, dy);
        return { x: sum.x + (planet.pull * dx) / d ** 3, y: sum.y + (planet.pull * dy) / d ** 3 };
      },
      { x: 0, y: 0 },
    );
  const radians = (aim.angle * Math.PI) / 180;
  let time = 0;
  let state = [
    level.launch.x, level.launch.y, aim.power * Math.cos(radians), -aim.power * Math.sin(radians),
  ] as const;
  type State = typeof state;
  const change = (at: number, [x, y, vx, vy]: State): State => {
    const pull = pullAt(at, x, y);
    return [vx, vy, pull.x, pull.y];
  };
  const moved = (from: State, by: State, step: number) =>
    from.map((value, index) => value + by[index]! * step) as unknown as State;

  return times.map((until) => {
    const steps = Math.ceil((until - time) / 0.0005);
    const step = steps > 0 ? (until - time) / steps : 0;
    for (let i = 0; i < steps; i += 1) {
      const a = change(time, state);
      const b = change(time + step / 2, moved(state, a, step / 2));
      const c = change(time + step / 2, moved(state, b, step / 2));
      const d = change(time + step, moved(state, c, step));
      const mean = a.map((value, k) => (value + 2 * b[k]! + 2 * c[k]! + d[k]!) / 6) as unknown as State;
      state = moved(state, mean, step);
      time += step;
    }
    time = until;
    const [x, y, vx, vy] = state;
    return { x, y, time, speed: Math.hypot(vx, vy) };
  });
}

/** Where a flight was at that time, between two of its points. */
function pointAt(path: readonly FlightPoint[], time: number): Point {
  const next = path.findIndex((point) => point.time >= time - 1e-9);
  if (next <= 0) return path[Math.max(next, 0)]!;
  const a = path[next - 1]!;
  const b = path[next]!;
  const share = (time - a.time) / (b.time - a.time);
  return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share };
}

const sun = body({ id: 'sun', radius: 15, pull: 400_000 });
const passingJupiter = body({
  id: 'jupiter', radius: 12, pull: 300_000, at: (time) => ({ x: 560 - 70 * time, y: 380 - 20 * time }),
});

describe('universe.slingshot: the flight', () => {
  it.each([
    ['right', 0, 1, 0],
    ['up', 90, 0, -1],
    ['left', 180, -1, 0],
    ['down', 270, 0, 1],
  ])('SLING-1 leaves to the %s at %i degrees, at the chosen speed', (_name, angle, right, down) => {
    const { path } = flyProbe(space([]), { angle, power: 120 });
    expect(path[0]).toMatchObject({ ...LAUNCH, time: 0 });
    expect(path[0]!.speed).toBeCloseTo(120, 6);
    const next = path[1]!;
    expect(next.time).toBeGreaterThan(0);
    expect(next.x - LAUNCH.x).toBeCloseTo(120 * next.time * right, 3);
    expect(next.y - LAUNCH.y).toBeCloseTo(120 * next.time * down, 3);
  });

  it.each<[string, SlingshotBody[], Aim]>([
    ['the Sun, passing below', [sun], { angle: 330, power: 150 }],
    ['the Sun, passing above', [sun], { angle: 20, power: 100 }],
    ['the Sun, slowly', [sun], { angle: 35, power: 90 }],
    ['a planet that moves', [passingJupiter], { angle: 15, power: 100 }],
    ['the Sun and a planet', [sun, passingJupiter], { angle: 30, power: 110 }],
  ])('SLING-1 flies as gravity says near %s', (_case, bodies, aim) => {
    const level = space(bodies);
    const { path } = flyProbe(level, aim);
    const expected = pathByNewton(level, aim, path.map(({ time }) => time));
    const straight = {
      x: LAUNCH.x + aim.power * Math.cos((aim.angle * Math.PI) / 180) * lastOf({ path } as Flight).time,
      y: LAUNCH.y - aim.power * Math.sin((aim.angle * Math.PI) / 180) * lastOf({ path } as Flight).time,
    };
    // Gravity has to matter here, or a straight line would pass as well.
    expect(distance(expected[expected.length - 1]!, straight)).toBeGreaterThan(60);

    // Half a percent of the map is what a small error of the flight's own steps may cost.
    const off = Math.max(...path.map((point, index) => distance(point, expected[index]!)));
    expect(off).toBeLessThan(4);
    const offSpeed = Math.max(...path.map(({ speed }, i) => Math.abs(speed / expected[i]!.speed - 1)));
    expect(offSpeed).toBeLessThan(0.02);
  });

  it('SLING-1 goes around the Sun in a circle at the right speed', () => {
    // A circle needs speed² = pull / distance: 100² = 1 000 000 / 100.
    const centre = { x: 400, y: 300 };
    const level = space([body({ id: 'sun', pull: 1_000_000 })], { launch: { x: 400, y: 200 } });
    const flight = flyProbe(level, { angle: 0, power: 100 });
    expect(flight.end).toBe('late');
    for (const point of flight.path) {
      expect(Math.abs(distance(point, centre) - 100)).toBeLessThan(5);
    }
  });

  it('SLING-1 reports the path evenly spaced in time', () => {
    const { path } = flyProbe(space([sun]), { angle: 20, power: 100 });
    const step = path[1]!.time - path[0]!.time;
    path.slice(1, -1).forEach((point, index) => {
      expect(point.time - path[index]!.time).toBeCloseTo(step, 6);
    });
    expect(lastOf({ path } as Flight).time - path[path.length - 2]!.time).toBeLessThanOrEqual(step + 1e-6);
  });

  it('SLING-2 arrives as soon as the probe is within reach of the target', () => {
    const target = { x: 400, y: 300 };
    const level = space([], { moonAt: still(target), reach: 20 });
    const flight = flyProbe(level, { angle: 0, power: 100 });
    expect(flight.end).toBe('arrived');
    expect(flight.hit).toBeUndefined();
    // 300 away, minus the reach of 20, at 100 per second.
    expect(Math.abs(lastOf(flight).time - 2.8)).toBeLessThan(0.1);
    expect(distance(lastOf(flight), target)).toBeLessThanOrEqual(20.01);
    for (const point of flight.path.slice(0, -1)) expect(distance(point, target)).toBeGreaterThan(20);
  });

  it('SLING-2 counts passing within reach, and not passing outside it', () => {
    const passing = (aside: number) =>
      flyProbe(space([], { moonAt: still({ x: 400, y: 300 + aside }), reach: 20 }), { angle: 0, power: 100 });
    expect(passing(18).end).toBe('arrived');
    expect(passing(-18).end).toBe('arrived');
    expect(passing(22).end).toBe('lost');
  });

  it('SLING-2 has to meet a moving target where it is by then', () => {
    // It crosses the probe's line, 300 ahead, after three seconds.
    const meeting = space([], { moonAt: (time) => ({ x: 400, y: 600 - 100 * time }), reach: 15 });
    expect(flyProbe(meeting, { angle: 0, power: 100 }).end).toBe('arrived');
    expect(flyProbe(meeting, { angle: 0, power: 200 }).end).toBe('lost');
    // Aimed at where it was at the launch.
    expect(flyProbe(meeting, { angle: 315, power: 100 }).end).not.toBe('arrived');
  });

  it('SLING-3 crashes into what is in the way, and names it', () => {
    const mars = body({ id: 'mars', radius: 12, at: still({ x: 300, y: 300 }) });
    const uranus = body({ id: 'uranus', radius: 12, at: still({ x: 500, y: 300 }) });
    const flight = flyProbe(space([uranus, mars]), { angle: 0, power: 100 });
    expect(flight).toMatchObject({ end: 'crashed', hit: 'mars', stars: 0 });
    expect(distance(lastOf(flight), { x: 300, y: 300 })).toBeLessThanOrEqual(12.01);
    expect(Math.abs(lastOf(flight).time - 1.88)).toBeLessThan(0.1);
  });

  it('SLING-3 falls into the Sun when aimed at it', () => {
    expect(flyProbe(space([sun]), { angle: 0, power: 100 })).toMatchObject({
      end: 'crashed', hit: 'sun', stars: 0,
    });
  });

  it('SLING-3 crashes into a planet that comes into the way, not into the place it left', () => {
    const venus = body({ id: 'venus', radius: 12, at: (time) => ({ x: 300, y: 500 - 100 * time }) });
    expect(flyProbe(space([venus]), { angle: 0, power: 100 })).toMatchObject({ end: 'crashed', hit: 'venus' });
    const leaving = body({ id: 'venus', radius: 12, at: (time) => ({ x: 300, y: 300 + 100 * time }) });
    expect(flyProbe(space([leaving]), { angle: 0, power: 100 }).end).toBe('lost');
  });

  it('SLING-3 passes what it does not touch, and arrives before it can hit what is behind the target', () => {
    const near = body({ id: 'mars', radius: 12, at: still({ x: 300, y: 315 }) });
    expect(flyProbe(space([near]), { angle: 0, power: 100 })).toMatchObject({ end: 'lost', stars: 0 });
    const behind = body({ id: 'mars', radius: 12, at: still({ x: 450, y: 300 }) });
    const level = space([behind], { moonAt: still({ x: 400, y: 300 }), reach: 20 });
    expect(flyProbe(level, { angle: 0, power: 100 }).end).toBe('arrived');
  });

  it.each([
    ['right', 0, 700],
    ['top', 90, 300],
    ['left', 180, 100],
    ['bottom', 270, 300],
  ])('SLING-4 is lost when it leaves the map at the %s', (_side, angle, way) => {
    const level = space([]);
    const flight = flyProbe(level, { angle, power: 100 });
    expect(flight).toMatchObject({ end: 'lost', stars: 0 });
    expect(flight.hit).toBeUndefined();
    expect(Math.abs(lastOf(flight).time - way / 100)).toBeLessThan(0.1);
    for (const point of flight.path.slice(0, -1)) expect(inside(level, point)).toBe(true);
  });

  it("SLING-4 is late when it still flies after the level's time", () => {
    const target = { moonAt: still({ x: 400, y: 300 }), reach: 20 };
    const tooShort = flyProbe(space([], { ...target, maxTime: 2.5 }), { angle: 0, power: 100 });
    expect(tooShort).toMatchObject({ end: 'late', stars: 0 });
    expect(tooShort.hit).toBeUndefined();
    expect(Math.abs(lastOf(tooShort).time - 2.5)).toBeLessThan(0.1);
    expect(flyProbe(space([], { ...target, maxTime: 3.1 }), { angle: 0, power: 100 }).end).toBe('arrived');
  });

  it.each([
    // At par or less: three. 15 % above par is still two, and that is 115 for 100.
    [100, 60, 3], [100, 100, 3], [100, 101, 2], [100, 115, 2], [100, 116, 1], [100, 300, 1],
    [60, 60, 3], [60, 69, 2], [60, 70, 1],
    [40, 46, 2], [40, 47, 1],
    [200, 230, 2], [200, 231, 1],
  ])('SLING-5 at par %i an arrival with power %i gets %i stars', (par, power, stars) => {
    const level = space([], { moonAt: still({ x: 400, y: 300 }), reach: 20, par });
    expect(flyProbe(level, { angle: 0, power })).toMatchObject({ end: 'arrived', stars });
  });
});

describe('universe.slingshot: the levels', () => {
  const byName = LEVELS.map((level) => [level.id, level] as const);

  it('SLING-9 lead to the Moon, Venus, Mars, Saturn and Neptune', () => {
    const journey = ['moon', 'venus', 'mars', 'saturn', 'neptune'];
    expect(LEVELS.map(({ id }) => id)).toEqual(journey);
    expect(LEVELS.map(({ target }) => target.body)).toEqual(journey);
    for (const { bodies, target } of LEVELS) {
      const goal = bodies.find(({ id }) => id === target.body);
      expect(goal).toBeDefined();
      expect(target.reach).toBeGreaterThan(goal!.radius);
    }
  });

  it.each(byName)('SLING-6 %s can be won with three stars, with whole numbers', (_id, level) => {
    const { min, max } = level.power;
    expect([min, max].every(Number.isInteger)).toBe(true);
    const upToPar = powersOf(level).filter((power) => power <= level.par).reverse();
    const best = firstAims(level, 1, ({ stars }) => stars === 3, upToPar);
    expect(best).toHaveLength(1);
    expect(flyProbe(level, best[0]!).end).toBe('arrived');
  });

  it.each(byName)('SLING-7 %s forgives: at least 12 different aims win it', (_id, level) => {
    expect(winsOf(level)).toHaveLength(12);
  });

  it('SLING-8 Saturn is out of reach when Jupiter is taken away', () => {
    const level = LEVELS[3];
    const alone = { ...level, bodies: level.bodies.filter(({ id }) => id !== 'jupiter') };
    expect(alone.bodies).toHaveLength(level.bodies.length - 1);
    expect(firstAims(alone, 1, ({ end }) => end === 'arrived')).toEqual([]);
  });

  it.each(byName)('SLING-10 in %s the visitor sees at most the first third of the real path', (_id, level) => {
    const { min, max } = level.power;
    const some = [min, level.par, max].flatMap((power) =>
      Array.from({ length: 24 }, (_, index) => ({ angle: index * 15, power })),
    );
    for (const aim of [...winsOf(level), ...some]) {
      const preview = previewPath(level, aim);
      const flight = flyProbe(level, aim);
      expect(preview.length).toBeGreaterThan(1);
      expect(preview[0]).toMatchObject({ x: level.launch.x, y: level.launch.y, time: 0 });

      // A third, counted in time or in points.
      const share = Math.min(
        preview[preview.length - 1]!.time / lastOf(flight).time,
        preview.length / flight.path.length,
      );
      expect(share).toBeLessThanOrEqual(1 / 3 + 1e-9);
      const off = Math.max(...preview.map((point) => distance(point, pointAt(flight.path, point.time))));
      expect(off).toBeLessThan(level.size.width / 500);
      const toTarget = preview.map((point) => distance(point, targetAt(level, point.time)));
      expect(Math.min(...toTarget)).toBeGreaterThan(level.target.reach);
    }
  });
});

describe('universe.slingshot: always true', () => {
  const anyAim = fc.constantFrom(...LEVELS).chain((level) =>
    fc.record({
      level: fc.constant(level),
      angle: fc.integer({ min: 0, max: 359 }),
      power: fc.integer({ min: level.power.min, max: level.power.max }),
    }),
  );

  it('SLING-A1 the same level and the same aim give the same flight', async () => {
    await fc.assert(
      fc.property(anyAim, anyAim, (one, other) => {
        const first = flyProbe(one.level, one);
        flyProbe(other.level, other);
        previewPath(one.level, one);
        expect(flyProbe(one.level, one)).toEqual(first);
      }),
    );
  });

  it('SLING-5 SLING-A1 the stars of any flight follow from its end and its power', async () => {
    await fc.assert(
      fc.property(anyAim, ({ level, angle, power }) => {
        const { end, stars, hit } = flyProbe(level, { angle, power });
        const deserved = power <= level.par ? 3 : 100 * power <= 115 * level.par ? 2 : 1;
        expect(stars).toBe(end === 'arrived' ? deserved : 0);
        expect(hit !== undefined).toBe(end === 'crashed');
        expect(hit).not.toBe(level.target.body);
      }),
    );
  });

  it('SLING-A2 with nothing that pulls, the path is straight and the speed even', async () => {
    const place = fc.record({
      x: fc.integer({ min: 0, max: 800 }),
      y: fc.integer({ min: 0, max: 600 }),
    });
    await fc.assert(
      fc.property(
        place, place, place,
        fc.integer({ min: 0, max: 359 }),
        fc.integer({ min: 1, max: 400 }),
        (launch, moon, mars, angle, power) => {
          fc.pre(distance(launch, moon) > 10 && distance(launch, mars) > 20);
          const level = space([body({ at: still(mars) })], { launch, moonAt: still(moon) });
          const { path } = flyProbe(level, { angle, power });
          const radians = (angle * Math.PI) / 180;
          for (const { x, y, time, speed } of path) {
            expect(Math.abs(x - (launch.x + power * Math.cos(radians) * time))).toBeLessThan(0.01);
            expect(Math.abs(y - (launch.y - power * Math.sin(radians) * time))).toBeLessThan(0.01);
            expect(Math.abs(speed - power)).toBeLessThan(0.01);
          }
        },
      ),
    );
  });

  it('SLING-A3 a probe that passed a planet standing still is as fast as before', async () => {
    // The planets and the powers of the real levels, on a map with room on every side.
    const planets = LEVELS.flatMap((level) =>
      level.bodies.filter(({ pull }) => pull > 0).map((planet) => ({ level, planet })),
    );
    expect(planets.length).toBeGreaterThan(0);
    await fc.assert(
      fc.property(
        fc.constantFrom(...planets).chain(({ level, planet }) =>
          fc.record({
            planet: fc.constant(planet),
            far: fc.constant(level.size.width / 2),
            power: fc.integer({ min: level.power.min, max: level.power.max }),
          }),
        ),
        fc.integer({ min: -100, max: 100 }),
        ({ planet, far, power }, aside) => {
          // Small numbers pass close to the planet, where it is hardest to get this right.
          const offset = Math.sign(aside) * (aside / 100) ** 2 * far * 0.8;
          const centre = { x: 2 * far, y: 2 * far };
          const launch = { x: centre.x - Math.sqrt(far ** 2 - offset ** 2), y: centre.y + offset };
          const level = space([{ ...planet, id: 'jupiter', at: still(centre) }], {
            launch,
            size: { width: 4 * far, height: 4 * far },
            moonAt: still({ x: 0, y: 0 }),
            // Nearer than `far` it is never slower than at the start: time enough to get out.
            maxTime: (4 * far) / power,
          });
          const flight = flyProbe(level, { angle: 0, power });
          fc.pre(flight.end !== 'crashed');

          const away = flight.path.map((point) => distance(point, centre));
          // The first passage: a slow probe is bound to the planet and comes round again.
          const closest = away.findIndex((d, index) => index > 0 && d > away[index - 1]!) - 1;
          const farAgain = flight.path.find((_, index) => index > closest && away[index]! >= far);
          expect(closest).toBeGreaterThan(0);
          expect(farAgain).toBeDefined();
          expect(Math.abs(farAgain!.speed / power - 1)).toBeLessThan(0.02);
        },
      ),
      { numRuns: 500 },
    );
  });
});
