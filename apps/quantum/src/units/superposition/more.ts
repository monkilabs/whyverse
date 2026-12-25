import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  nobel: source('Nobel Prize 2022: The story in plain words', 'https://www.nobelprize.org/prizes/physics/2022/popular-information/'),
  two: source('ETH Zurich: One atom at two places', 'https://tiqi.ethz.ch/news/tiqi-news/2016/04/quantum-interference-between-two-different-locations.html'),
  cat: source('ETH Zurich: Fat quantum cats', 'https://ethz.ch/en/news-and-events/eth-news/news/2023/04/fat-quantum-cats.html'),
  bell: source('Physics World: A quantum renaissance', 'https://physicsworld.com/a/a-quantum-renaissance/'),
  qc: source('Caltech: Quantum computers', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-computing-computers'),
  quantum: source('Caltech: Quantum physics', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-physics'),
  nobel25: source('Nobel Prize in Physics 2025', 'https://www.nobelprize.org/prizes/physics/2025/popular-information/'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  coin: [
    on23('coin-word', S.quantum),
    on24('coin-clock', S.nist),
    on23('coin-no-secret', S.nobel),
  ],
  mix: [
    on24('mix-places', S.two),
    on23('mix-qubit', S.qc),
  ],
  cat: [
    on23('cat-truth', S.nobel25),
    on24('cat-fat', S.cat),
    on24('cat-word', S.bell),
  ],
} satisfies Record<string, readonly Detail[]>;
