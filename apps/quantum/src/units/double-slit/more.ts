import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  ligo: source('LIGO: The detectors', 'https://ligo.org/science-summaries/GW150914Detector/'),
  cat: source('ETH Zurich: Fat quantum cats', 'https://ethz.ch/en/news-and-events/eth-news/news/2023/04/fat-quantum-cats.html'),
  year: source('CERN: The year of quantum science', 'https://home.cern/cern-welcomes-international-year-quantum-science-and-technology/'),
  ripples: source('Caltech: Quantum physics', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics'),
  secret: source('Caltech: Quantum cryptography', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-cryptography'),
  big: source('Space.com: 2,000 atoms in two places at once', 'https://www.space.com/2000-atoms-in-two-places-at-once.html'),
  vienna: source('University of Vienna: Metal clumps in a quantum state', 'https://www.univie.ac.at/en/news/detail/metal-clumps-in-quantum-state-vienna-research-team-breaks-records'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  waves: [
    on23('waves-ligo', S.ligo),
    on23('waves-pond', S.ripples),
  ],
  single: [
    on24('single-year', S.year),
  ],
  peek: [
    on23('peek-spy', S.secret),
  ],
  large: [
    on23('large-limit', S.vienna),
    on23('large-2019', S.big),
    on24('large-crystal', S.cat),
  ],
} satisfies Record<string, readonly Detail[]>;
