import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  blue: source('NASA: Blue and bizarre', 'https://science.nasa.gov/resource/blue-and-bizarre/'),
  cmb: source('ESA: Planck and the oldest light', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_and_the_cosmic_microwave_background'),
  lines: source('NASA Webb: How absorption and emission spectra work', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-how-absorption-and-emission-spectra-work/'),
  air: source('Harvard: Signs of air on LHS 1140 b', 'https://current.fas.harvard.edu/stories/harvard-scientists-detect-atmosphere-distant-earth-planet'),
  first: source('NASA: Hubble’s closest look at a quasar', 'https://science.nasa.gov/missions/hubble/nasas-hubble-takes-the-closest-ever-look-at-a-quasar/'),
  voyager: source('NASA: Voyager 1, one light-day from Earth', 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/'),
  light: source('NASA Webb: Light and matter', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-light-and-matter/'),
  lava: source('NASA: The lava planet', 'https://science.nasa.gov/universe/exoplanets/the-exploration-behind-the-inspiration-at-nasa/'),
  mars: source('NASA: Mars facts', 'https://science.nasa.gov/mars/facts/'),
  methane: source('arXiv: Methane on comet 3I/ATLAS', 'https://arxiv.org/abs/2607.00202'),
  mom: source('NASA: Webb and the galaxy MoM-z14', 'https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/'),
  hebe: source('NASA: Signs of the first stars', 'https://science.nasa.gov/missions/webb/evidence-stacks-up-nasas-webb-details-some-of-first-stars-to-form/'),
} as const;
const { detail: on22 } = checkedOn('2026-12-22');
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  prism: [
    on23('prism-energy', S.light),
    on24('prism-planet', S.blue),
    on24('prism-micro', S.cmb),
  ],
  lines: [
    on23('lines-why', S.lines),
    on22('lines-air', S.air, { found: '2026-07-01' }),
    on24('lines-rock', S.lava),
  ],
  shift: [
    on24('shift-quasar', S.first),
    on24('shift-most', S.cmb),
  ],
  mirror: [
    on22('mirror-far', S.mom),
    on22('mirror-first', S.hebe, { open: true }),
    on22('mirror-comet', S.methane, { found: '2026-07-01' }),
  ],
  past: [
    on24('past-mars', S.mars),
    on22('past-voyager', S.voyager),
    on24('past-quasar', S.first),
  ],
} satisfies Record<string, readonly Detail[]>;
