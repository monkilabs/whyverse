import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  yeh: source('Caltech: Quantum materials', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/ask-expert-quantum/quantum-materials-nai-chang-yeh'),
  sense: source('NIST: Quantum sensing explained', 'https://www.nist.gov/quantum-information-science/quantum-sensing-explained'),
  every: source('NIST: Quantum is here, there and everywhere', 'https://www.nist.gov/comment/158931'),
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  cat: source('ETH Zurich: Fat quantum cats', 'https://ethz.ch/en/news-and-events/eth-news/news/2023/04/fat-quantum-cats.html'),
  nobel: source('Nobel Prize 2025: The story in plain words', 'https://www.nobelprize.org/prizes/physics/2025/popular-information/'),
  ibm: source('IBM: Quantum advantage on logical circuits', 'https://newsroom.ibm.com/2026-07-30-ibm-and-the-university-of-chicago-demonstrate-quantum-advantage,-establishing-trusted-quantum-computation-on-logical-circuits'),
  year: source('CERN: The year of quantum science', 'https://home.cern/cern-welcomes-international-year-quantum-science-and-technology/'),
  day: source('CERN: World Quantum Day', 'https://home.cern/cern-marks-second-world-quantum-day/'),
  clocks: source('NIST: Atomic clocks as sensors', 'https://www.nist.gov/quantum-information-science/quantum-sensing-explained/atomic-clocks-exquisite-sensors-more-just-time'),
  tech: source('Caltech: Quantum technology', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-technology'),
  computing: source('Caltech: Quantum computing', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-computing-computers'),
  polaron: source('The experiment that filled a giant with atoms', 'https://arxiv.org/abs/1706.03717'),
  trilobite: source('University of Kaiserslautern-Landau: Giant trilobite molecules', 'https://rptu.de/en/newsroom/detail/news/studie-physiker-erzeugen-riesige-trilobiten-molekuele'),
  television: source('NIST: Atomic television', 'https://www.nist.gov/node/1714026'),
  haroche: source('Serge Haroche: Controlling photons in a box, his Nobel lecture', 'https://www.nobelprize.org/uploads/2018/06/haroche-lecture.pdf'),
  room: source('Live Science: 6,000 atoms at room temperature', 'https://www.livescience.com/technology/computing/quantum-record-smashed-as-scientists-build-mammoth-6-000-qubit-system-and-it-works-at-room-temperature'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on26 } = checkedOn('2026-12-26');

export const MORE = {
  pocket: [
    on23('pocket-aside', S.tech),
    on24('pocket-billions', S.yeh),
    on24('pocket-mri', S.sense),
    on24('pocket-roof', S.every),
  ],
  clock: [
    on24('clock-first', S.sense),
    on24('clock-oil', S.clocks),
    on24('clock-both', S.nist),
  ],
  qubit: [
    on23('qubit-many', S.computing),
    on24('qubit-crystal', S.cat),
    on24('qubit-limit', S.nist),
  ],
  giant: [
    on26('giant-radio', S.television),
    on26('giant-photon', S.haroche),
    on26('giant-warm', S.room),
  ],
  guests: [
    on26('guests-count', S.polaron),
    on26('guests-growth', S.polaron),
    on26('guests-trilobite', S.trilobite),
  ],
  computer: [
    on23('computer-nobel', S.nobel),
    on23('computer-size', S.ibm),
  ],
  open: [
    on24('open-hundred', S.year),
    on24('open-day', S.day),
  ],
} satisfies Record<string, readonly Detail[]>;
