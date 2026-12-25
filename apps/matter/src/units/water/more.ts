import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  moons: source('NASA: The most marvelous moons', 'https://science.nasa.gov/solar-system/moons/10-things-about-our-solar-systems-most-marvelous-moons/'),
  rings: source('NASA: Saturn’s rings, seen by Cassini', 'https://science.nasa.gov/mission/cassini/science/rings/'),
} as const;
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  ice: [
    on25('ice-four', S.iapws),
    on25('ice-weight', S.calc),
  ],
  melt: [
    on25('melt-cloud', S.guide),
    on25('melt-hot', S.weird, { open: true }),
  ],
  boil: [
    on25('boil-neither', S.guide),
    on24('boil-titan', ALSO.moons),
  ],
  kinds: [
    on24('kinds-rings', ALSO.rings),
    on24('kinds-europa', ALSO.moons),
  ],
} satisfies Record<string, readonly Detail[]>;
