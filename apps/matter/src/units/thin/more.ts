import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  giants: source('NASA: Star types', 'https://science.nasa.gov/universe/stars/types/'),
  least: source('Least Is Most: Graphene explained', 'https://leastismost.com/graphene-explained/'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  pencil: [
    on25('pencil-write', S.odinity),
    on25('pencil-play', S.mail),
    on23('pencil-star', ALSO.giants),
  ],
  net: [
    on25('net-three', ALSO.least),
  ],
  clear: [
    on25('clear-thin', ALSO.least),
  ],
} satisfies Record<string, readonly Detail[]>;
