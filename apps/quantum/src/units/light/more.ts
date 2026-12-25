import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  day: source('CERN: World Quantum Day', 'https://home.cern/cern-marks-second-world-quantum-day/'),
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  every: source('NIST: Quantum is here, there and everywhere', 'https://www.nist.gov/comment/158931'),
  tech: source('Caltech: Quantum technology in everyday life', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-technology'),
  cold: source('CERN: Atoms from the cold', 'https://home.cern/events/massimo-inguscio-atoms-cold-measurement-time-quantum-computing'),
  ligo: source('LIGO: The detectors', 'https://ligo.org/science-summaries/GW150914Detector/'),
  star: source('NASA Webb: Light and matter', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-light-and-matter/'),
  helium: source('NASA: Helios, helium', 'https://science.nasa.gov/image-article/apod-2001-january-20-helios-helium/'),
  tweezers: source('Nobel Prize in Physics 2018', 'https://www.nobelprize.org/prizes/physics/2018/popular-information/'),
  atto: source('Nobel Prize in Physics 2023', 'https://www.nobelprize.org/prizes/physics/2023/popular-information/'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  drops: [
    on23('drops-both', S.nist),
    on24('drops-word', S.day),
    on24('drops-solar', S.nist),
  ],
  energy: [
    on24('energy-led', S.every),
    on23('energy-stars', S.star),
  ],
  ladder: [
    on24('ladder-clock', S.tech),
    on23('ladder-helium', S.helium),
  ],
  laser: [
    on24('laser-colour', S.every),
    on24('laser-cold', S.cold),
    on23('laser-ligo', S.ligo),
    on25('laser-tweezers', S.tweezers),
    on25('laser-flash', S.atto),
  ],
} satisfies Record<string, readonly Detail[]>;
