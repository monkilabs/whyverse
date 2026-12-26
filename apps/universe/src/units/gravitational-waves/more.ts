import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  heavy: source('LIGO: The heaviest pair of black holes', 'https://ligo.org/detections/gw231123/'),
  ten: source('LIGO: Ten years of catching black holes', 'https://ligo.org/ten-years-later-ligo-is-a-black-hole-hunting-machine/'),
  seen: source('LIGO: Two neutron stars collide', 'https://ligo.org/science-summaries/gw170817mma/'),
  paper: source('LIGO and Virgo: The paper on GW170817', 'https://dcc.ligo.org/public/0145/P170817/008/LIGO-P170817.pdf'),
  beyond: source('NASA: Beyond Einstein', 'https://assets.science.nasa.gov/content/dam/science/astro/programs/physics-of-the-cosmos/documents/brochures-factsheets/heritage/Beyond-Einstein.pdf'),
  theory: source('LIGO: The heaviest merger to date', 'https://www.ligo.caltech.edu/news/ligo20250715'),
  catalog: source('LIGO: The first catalogue', 'https://ligo.org/science-summaries/o2catalog/'),
  pulsar: source('NASA: The pulsar that won a Nobel prize', 'https://imagine.gsfc.nasa.gov/educators/programs/cosmictimes/online_edition/1993/nobel.html'),
  newest: source('LIGO: The newest catalogue of detections', 'https://ligo.org/detections/o4b-catalog/'),
  clocks: source('US National Science Foundation: Gravitational waves found with cosmic clocks', 'https://www.nsf.gov/science-matters/gravitational-waves-colossal-black-holes-found-using-cosmic'),
  hum: source('NANOGrav: Exotic stars and a hum from the cosmos', 'https://www.eurekalert.org/news-releases/993934'),
  five: source('Five pulsar teams together: the search for the background of waves', 'https://arxiv.org/abs/2512.08666'),
  questions: source('NASA: Questions about LISA', 'https://lisa.nasa.gov/faq.html'),
  pathfinder: source('ESA: LISA Pathfinder exceeds expectations', 'https://www.esa.int/Science_Exploration/Space_Science/LISA_Pathfinder_exceeds_expectations'),
  building: source('ESA: Construction of LISA begins', 'https://www.esa.int/Science_Exploration/Space_Science/LISA/Construction_of_ESA_s_ambitious_LISA_mission_begins'),
  china: source('Nature Astronomy: The Chinese detectors in space', 'https://arxiv.org/abs/2109.07442'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');
const { detail: on26 } = checkedOn('2026-12-26');

export const MORE = {
  ripple: [
    on24('ripple-tiny', S.beyond),
    on24('ripple-race', S.paper),
  ],
  pair: [
    on25('pair-hint', S.pulsar),
    on24('pair-heaviest', S.heavy),
    on24('pair-lost', S.heavy),
    on24('pair-riddle', S.theory, { open: true }),
  ],
  ligo: [
    on23('ligo-hair', S.ten),
    on24('ligo-einstein', S.beyond),
    on24('ligo-alarm', S.seen),
  ],
  catch: [
    on23('catch-near', S.ten),
    on24('catch-both', S.catalog),
    on26('catch-faster', S.newest),
  ],
  pulsars: [
    on26('pulsars-field', S.clocks),
    on26('pulsars-hum', S.hum),
    on26('pulsars-proof', S.five, { open: true }),
  ],
  lisa: [
    on26('lisa-drift', S.questions),
    on26('lisa-test', S.pathfinder),
    on26('lisa-build', S.building, { found: '2025-06-17' }),
    on26('lisa-china', S.china),
  ],
} satisfies Record<string, readonly Detail[]>;
