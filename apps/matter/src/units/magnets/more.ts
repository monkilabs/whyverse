import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  magnetars: source('NASA: Magnetars in the sky', 'https://science.nasa.gov/image-article/apod-2004-november-26-magnetars-in-the-sky/'),
  moons: source('NASA: The most marvelous moons', 'https://science.nasa.gov/solar-system/moons/10-things-about-our-solar-systems-most-marvelous-moons/'),
} as const;
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  spins: [
    on25('spins-copper', S.ember),
    on25('spins-others', S.simply),
  ],
  half: [
    on25('half-metals', S.degree),
  ],
  patches: [
    on25('patches-forge', S.feynman),
  ],
  earth: [
    on24('earth-magnetars', ALSO.magnetars),
    on24('earth-ganymede', ALSO.moons),
  ],
} satisfies Record<string, readonly Detail[]>;
