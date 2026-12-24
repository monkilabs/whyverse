import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  hist: source('NASA: Cosmic history', 'https://science.nasa.gov/universe/overview/'),
  cmb: source('ESA: Planck and the oldest light', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_and_the_cosmic_microwave_background'),
  planck: source('ESA: Planck’s picture of the universe', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_reveals_an_almost_perfect_Universe'),
  early: source('NASA: The brightest quasar of the early universe', 'https://science.nasa.gov/missions/hubble/nasas-hubble-helps-astronomers-uncover-the-brightest-quasar-in-the-early-universe/'),
  webb: source('NASA: Webb and the early universe', 'https://science.nasa.gov/mission/webb/early-universe/'),
  stars: source('NASA: Stars', 'https://science.nasa.gov/universe/stars/'),
  types: source('NASA: Star types', 'https://science.nasa.gov/universe/stars/types/'),
  cobe: source('NASA: What COBE found', 'https://science.nasa.gov/mission/cobe/science/'),
  structure: source('ESA: How structure formed', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/History_of_cosmic_structure_formation'),
  bang: source('NASA: The Big Bang', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/'),
  ask: source('NASA: Ask an astrophysicist', 'https://imagine.gsfc.nasa.gov/ask_astro/stars.html'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  bang: [
    on24('bang-heat', S.hist),
    on24('bang-before', S.hist),
    on24('bang-predicted', S.cobe),
  ],
  soup: [
    on24('soup-trios', S.structure),
    on24('soup-five', S.hist),
    on24('soup-traces', S.hist),
  ],
  glow: [
    on24('glow-noise', S.cobe),
    on24('glow-even', S.cmb),
    on24('glow-red', S.cmb),
    on24('glow-map', S.planck),
  ],
  dawn: [
    on24('dawn-pure', S.hist),
    on24('dawn-giants', S.early),
  ],
  far: [
    on24('far-wall', S.bang),
    on24('far-lens', S.webb),
    on24('far-quasar', S.early),
  ],
  end: [
    on23('end-sun', S.ask),
    on23('end-embers', S.stars),
    on23('end-dwarfs', S.types),
  ],
} satisfies Record<string, readonly Detail[]>;
