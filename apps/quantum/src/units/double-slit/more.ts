import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  ligo: source('LIGO: The detectors', 'https://ligo.org/science-summaries/GW150914Detector/'),
  cat: source('ETH Zurich: Fat quantum cats', 'https://ethz.ch/en/news-and-events/eth-news/news/2023/04/fat-quantum-cats.html'),
  qm: source('US Department of Energy: Quantum mechanics', 'https://www.energy.gov/science/doe-explainsquantum-mechanics'),
  year: source('CERN: The year of quantum science', 'https://home.cern/cern-welcomes-international-year-quantum-science-and-technology/'),
  qc: source('Caltech: Quantum computers', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-computing-computers'),
  ripples: source('Caltech: Quantum physics', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics'),
  secret: source('Caltech: Quantum cryptography', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-cryptography'),
  big: source('Space.com: 2,000 atoms in two places at once', 'https://www.space.com/2000-atoms-in-two-places-at-once.html'),
  heavy: source('Caltech: Quantum experiments', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics-experiments'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  waves: [
    on23('waves-ligo', S.ligo),
    on23('waves-pond', S.ripples),
  ],
  single: [
    on24('single-function', S.qm),
    on24('single-year', S.year),
  ],
  peek: [
    on23('peek-air', S.qc),
    on23('peek-spy', S.secret),
  ],
  large: [
    on23('large-2019', S.big),
    on23('large-why', S.heavy),
    on24('large-crystal', S.cat),
  ],
} satisfies Record<string, readonly Detail[]>;
