/**
 * Prints, for each Slingshot level, how many aims win it, the least power that
 * does, and how many win without its helpers. Run it after a change to a level:
 *
 *   npx tsx scripts/slingshot-levels.ts
 */
import { flyProbe } from '../apps/universe/src/units/slingshot/src/flight';
import { LEVELS } from '../apps/universe/src/units/slingshot/src/levels';
import type { SlingshotLevel } from '../apps/universe/src/units/slingshot/contract';

function survey(level: SlingshotLevel) {
  const ends: Record<string, number> = { arrived: 0, crashed: 0, lost: 0, late: 0 };
  let withPar = 0;
  let least = Infinity;
  let example = '';
  for (let angle = 0; angle < 360; angle++) {
    for (let power = level.power.min; power <= level.power.max; power++) {
      const flight = flyProbe(level, { angle, power });
      ends[flight.end] = (ends[flight.end] ?? 0) + 1;
      if (flight.end !== 'arrived') continue;
      if (flight.stars === 3) withPar++;
      if (power < least) {
        least = power;
        example = `${angle}° at ${power}`;
      }
    }
  }
  return { arrived: ends['arrived'], withPar, least, example, crashed: ends['crashed'], lost: ends['lost'], late: ends['late'] };
}

for (const level of LEVELS) {
  console.log(level.id, survey(level));
  if (level.id === 'saturn') {
    console.log('  without Jupiter', survey({ ...level, bodies: level.bodies.filter((b) => b.id !== 'jupiter') }));
  }
}
