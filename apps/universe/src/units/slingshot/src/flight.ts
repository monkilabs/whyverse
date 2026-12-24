import type { Aim, Flight, FlightPoint, FlyProbe, PreviewPath, SlingshotBody, SlingshotLevel } from '../contract';

/** Seconds between two steps of the calculation. Small enough that a fast probe can't jump over a planet. */
const STEP = 1 / 120;
/** The path keeps every fourth step: 30 points a second. */
const STEPS_PER_POINT = 4;
/** The aiming line shows this part of the longest possible flight, and stops short of telling how it ends. */
const PREVIEW_SECONDS = 1.6;

function starsFor(level: SlingshotLevel, power: number): 1 | 2 | 3 {
  if (power <= level.par) return 3;
  // In whole numbers: 200 * 1.15 comes out just under 230.
  return power * 100 <= level.par * 115 ? 2 : 1;
}

export const flyProbe: FlyProbe = (level, aim) => {
  const { bodies, target, size } = level;
  const path: FlightPoint[] = [];
  const radians = (aim.angle * Math.PI) / 180;
  // Plain numbers instead of points: the loop below runs thousands of times
  // while the visitor drags the aim.
  let { x, y } = level.launch;
  let vx = Math.cos(radians) * aim.power;
  let vy = -Math.sin(radians) * aim.power;
  let ax = 0;
  let ay = 0;

  const addPoint = (time: number) => path.push({ x, y, time, speed: Math.hypot(vx, vy) });
  const finish = (time: number, end: Flight['end'], more: Partial<Flight> = {}): Flight => {
    if (path[path.length - 1]?.time !== time) addPoint(time);
    return { path, end, stars: end === 'arrived' ? starsFor(level, aim.power) : 0, ...more };
  };

  /** Sets the pull at this place and time, and returns the body the probe is touching. */
  const feel = (time: number): SlingshotBody | undefined => {
    ax = 0;
    ay = 0;
    let touched: SlingshotBody | undefined;
    for (const body of bodies) {
      const centre = body.at(time);
      const dx = centre.x - x;
      const dy = centre.y - y;
      const squared = dx * dx + dy * dy;
      const limit = body.id === target.body ? target.reach : body.radius;
      if (squared <= limit * limit) touched ??= body;
      if (body.pull === 0) continue;
      const strength = body.pull / (squared * Math.sqrt(squared));
      ax += dx * strength;
      ay += dy * strength;
    }
    return touched;
  };

  addPoint(0);
  feel(0);
  const steps = Math.round(level.maxTime / STEP);
  for (let step = 1; step <= steps; step++) {
    const time = step * STEP;
    // Velocity Verlet: it keeps the energy of a long flight steady, which a
    // plain step-by-step sum does not.
    x += vx * STEP + (ax * STEP * STEP) / 2;
    y += vy * STEP + (ay * STEP * STEP) / 2;
    const beforeX = ax;
    const beforeY = ay;
    const touched = feel(time);
    vx += ((beforeX + ax) * STEP) / 2;
    vy += ((beforeY + ay) * STEP) / 2;

    if (touched) {
      return touched.id === target.body ? finish(time, 'arrived') : finish(time, 'crashed', { hit: touched.id });
    }
    if (x < 0 || y < 0 || x > size.width || y > size.height) return finish(time, 'lost');
    if (step % STEPS_PER_POINT === 0) addPoint(time);
  }
  return finish(steps * STEP, 'late');
};

export const previewPath: PreviewPath = (level: SlingshotLevel, aim: Aim) => {
  const { path } = flyProbe(level, aim);
  // At most a third of the flight, so the line never reaches the point where it ends.
  const points = Math.max(2, Math.min(Math.round(PREVIEW_SECONDS * 30), Math.floor(path.length / 3)));
  return path.slice(0, points);
};
