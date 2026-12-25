import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  nuclei: source('US Department of Energy: Nuclei', 'https://www.energy.gov/science/doe-explainsnuclei'),
  electrons: source('US Department of Energy: Electrons', 'https://www.energy.gov/science/doe-explainselectrons'),
  quarks: source('US Department of Energy: Quarks and gluons', 'https://www.energy.gov/science/doe-explainsquarks-and-gluons'),
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  yeh: source('Caltech: Quantum materials', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/ask-expert-quantum/quantum-materials-nai-chang-yeh'),
  glue: source('CERN: The other 99%', 'https://home.cern/other-99/'),
  forces: source('Nobel Prize: Forces', 'https://www.nobelprize.org/prizes/themes/forces/'),
  muons: source('US Department of Energy: Muons', 'https://www.energy.gov/science/doe-explainsmuons'),
  star: source('NASA Imagine the Universe: Neutron stars', 'https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html'),
  inside: source('US Department of Energy: Protons and neutrons', 'https://www.energy.gov/science/np/articles/protons-and-neutrons-things-arent-same-inside-nuclei'),
  nano: source('National Nanotechnology Initiative: Just how small is “nano”?', 'https://www.nano.gov/about-nanotechnology/just-how-small-is-nano'),
  alice: source('CERN: ALICE', 'https://home.cern/science/experiments/alice/'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  atoms: [
    on23('atoms-aside', S.nano),
    on24('atoms-neutral', S.electrons),
    on24('atoms-chips', S.nist),
    on24('atoms-trap', S.yeh),
  ],
  cloud: [
    on23('cloud-light', S.glue),
    on24('cloud-chemistry', S.nuclei),
    on24('cloud-nothing-inside', S.electrons),
  ],
  core: [
    on23('core-empty', S.alice),
    on24('core-mass', S.nuclei),
    on24('core-found', S.nuclei),
    on24('core-neutron', S.forces),
    on24('core-star', S.star),
  ],
  quarks: [
    on23('quarks-alone', S.alice),
    on24('quarks-six', S.quarks),
    on24('quarks-recipe', S.inside),
    on24('quarks-soup', S.quarks),
  ],
  end: [
    on24('end-muon', S.muons),
    on24('end-rain', S.muons),
  ],
} satisfies Record<string, readonly Detail[]>;
