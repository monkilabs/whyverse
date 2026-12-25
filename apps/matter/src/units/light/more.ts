import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  tele: source('Physics World: Teleportation to a satellite', 'https://physicsworld.com/a/quantum-satellites-demonstrate-teleportation-and-encryption/'),
} as const;
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  led: [
    on25('led-tube', S.led),
  ],
  white: [
    on25('white-who', S.led),
    on25('white-luck', S.led),
  ],
  eye: [
    on24('eye-solar', ALSO.nist),
  ],
  fibre: [
    on25('fibre-length', S.phys),
    on25('fibre-first', S.eye),
    on24('fibre-single', ALSO.tele),
  ],
} satisfies Record<string, readonly Detail[]>;
