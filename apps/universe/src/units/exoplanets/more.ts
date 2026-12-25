import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  blue: source('NASA: Blue and bizarre', 'https://science.nasa.gov/resource/blue-and-bizarre/'),
  voyager: source('NASA: Voyager 1, one light-day from Earth', 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/'),
  air: source('Harvard: Signs of air on LHS 1140 b', 'https://current.fas.harvard.edu/stories/harvard-scientists-detect-atmosphere-distant-earth-planet'),
  lines: source('NASA Webb: How absorption and emission spectra work', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-how-absorption-and-emission-spectra-work/'),
  cmb: source('ESA: Planck and the oldest light', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_and_the_cosmic_microwave_background'),
  strange: source('NASA: Strange new worlds', 'https://science.nasa.gov/exoplanets/immersive/strange-new-worlds/'),
  horrors: source('NASA: Galaxy of horrors', 'https://science.nasa.gov/exoplanets/immersive/galaxy-of-horrors/'),
  hot: source('NASA: The strange attraction of hot Jupiters', 'https://science.nasa.gov/science-research/astrophysics/17aug_hotjupiters/'),
  flare: source('NASA: A planet loses its air', 'https://science.nasa.gov/missions/hubble/hubble-swift-detect-first-ever-changes-in-an-exoplanet-atmosphere/'),
  trappist: source('NASA: TRAPPIST-1', 'https://science.nasa.gov/exoplanets/trappist1/'),
  zone: source('NASA: Europa, a world of ice', 'https://science.nasa.gov/missions/europa-clipper/europa-a-world-of-ice-with-potential-for-life/'),
  oceans: source('NASA: Ocean worlds', 'https://science.nasa.gov/solar-system/ocean-worlds/'),
  neighbors: source('NASA: Life in our solar system?', 'https://science.nasa.gov/universe/exoplanets/life-in-our-solar-system-meet-the-neighbors/'),
  lightYear: source('NASA: What is a light-year?', 'https://science.nasa.gov/exoplanets/what-is-a-light-year/'),
  first: source('NASA: The Nobel prize for the first one', 'https://science.nasa.gov/universe/exoplanets/nobel-winners-changed-our-understanding-with-exoplanet-discovery/'),
} as const;
const { detail: on22 } = checkedOn('2026-12-22');
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  crowd: [
    on25('crowd-first', S.first),
    on24('crowd-glass', S.blue),
    on24('crowd-lava', S.strange),
    on24('crowd-suns', S.strange),
    on24('crowd-egg', S.horrors),
    on24('crowd-dead', S.horrors),
  ],
  shadow: [
    on24('shadow-three', S.hot),
    on24('shadow-year', S.flare),
    on24('shadow-colour', S.blue),
  ],
  seven: [
    on23('seven-far', S.trappist),
    on24('seven-goldilocks', S.zone),
  ],
  air: [
    on23('air-how', S.lines),
    on24('air-lost', S.flare),
    on22('air-far', S.air),
  ],
  rogue: [
    on24('rogue-warm', S.oceans),
    on24('rogue-cold', S.cmb),
  ],
  next: [
    on22('next-voyager', S.voyager),
    on24('next-near', S.neighbors),
    on23('next-measure', S.lightYear),
  ],
} satisfies Record<string, readonly Detail[]>;
