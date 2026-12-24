import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  qm: source('US Department of Energy: Quantum mechanics', 'https://www.energy.gov/science/doe-explainsquantum-mechanics'),
  day: source('CERN: World Quantum Day', 'https://home.cern/cern-marks-second-world-quantum-day/'),
  cold: source('CERN: Atoms from the cold', 'https://home.cern/events/massimo-inguscio-atoms-cold-measurement-time-quantum-computing'),
  star: source('NASA Imagine the Universe: Neutron stars', 'https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html'),
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  principle: source('Caltech: The uncertainty principle', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/uncertainty-principle'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  trade: [
    on24('trade-wave', S.qm),
    on24('trade-planck', S.day),
  ],
  photo: [
    on23('photo-pairs', S.principle),
    on24('photo-exact', S.cold),
  ],
  jail: [
    on24('jail-star', S.star),
    on24('jail-chips', S.nist),
  ],
} satisfies Record<string, readonly Detail[]>;
