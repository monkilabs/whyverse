import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  nuclei: source('US Department of Energy: Nuclei', 'https://www.energy.gov/science/doe-explainsnuclei'),
  electrons: source('US Department of Energy: Electrons', 'https://www.energy.gov/science/doe-explainselectrons'),
  neutron: source('NASA Imagine the Universe: Neutron stars', 'https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html'),
} as const;
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  empty: [
    on25('empty-size', S.street),
    on24('empty-weight', ALSO.nuclei),
  ],
  push: [
    on25('push-fall', S.street),
    on24('push-balance', ALSO.electrons),
  ],
  seats: [
    on25('seats-others', S.nasa),
    on24('seats-chemistry', ALSO.nuclei),
  ],
  star: [
    on24('star-more', ALSO.neutron),
    on24('star-sugar', ALSO.neutron),
  ],
} satisfies Record<string, readonly Detail[]>;
