import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  quasars: source('NASA: Quasars, seen by Hubble', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-quasars/'),
  first: source('NASA: Hubble’s closest look at a quasar', 'https://science.nasa.gov/missions/hubble/nasas-hubble-takes-the-closest-ever-look-at-a-quasar/'),
  record: source('ESO: The brightest and fastest-growing quasar', 'https://www.eso.org/public/news/eso2402/'),
  tsunami: source('NASA: Quasar tsunamis', 'https://science.nasa.gov/missions/hubble/quasar-tsunamis-rip-across-galaxies/'),
  weird: source('NASA: Neutron stars are weird', 'https://science.nasa.gov/universe/stories/quick-reads/neutron-stars-are-weird/'),
  gaia: source('ESA: Gaia reveals 23 dormant black holes', 'https://www.esa.int/media/about-us/directorates/science/gaia/gaia-s-new-data-release-reveals-23-dormant-black-holes'),
  best: source('NASA: The best image of quasar 3C 273', 'https://science.nasa.gov/missions/hubble/nasas-hubble-gets-the-best-image-of-bright-quasar-3c-273/'),
  early: source('NASA: The brightest quasar of the early universe', 'https://science.nasa.gov/missions/hubble/nasas-hubble-helps-astronomers-uncover-the-brightest-quasar-in-the-early-universe/'),
  near: source('Phys.org: Gaia’s stars, planets and black holes', 'https://phys.org/news/2026-12-gaia-stars-exoplanets-black-holes.html'),
  hub: source('NASA: Black holes, seen by Hubble', 'https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-black-holes/'),
  beam: source('NASA: A quasar in a dusty galaxy', 'https://science.nasa.gov/missions/hubble/quasar-may-be-embedded-in-unusually-dusty-galaxy/'),
  webb: source('NASA: Webb and the quasars', 'https://science.nasa.gov/missions/webb/nasas-webb-will-use-quasars-to-unlock-the-secrets-of-the-early-universe/'),
  safety: source('NASA: Black hole safety brochure', 'https://assets.science.nasa.gov/content/dam/science/astro/universe/2023/09/black_hole_safety_brochure_web_final.pdf'),
} as const;
const { detail: on22 } = checkedOn('2026-12-22');
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  hole: [
    on23('hole-size', S.safety),
    on24('hole-quasars', S.quasars),
    on24('hole-record', S.record),
    on24('hole-first', S.first),
    on24('hole-name', S.best),
  ],
  fall: [
    on24('fall-wind', S.tsunami),
    on24('fall-beam', S.beam),
  ],
  calm: [
    on24('calm-too-light', S.weird),
    on22('calm-near', S.near, { open: true }),
  ],
  heart: [
    on24('heart-others', S.quasars),
    on24('heart-small', S.record),
    on24('heart-shape', S.webb),
  ],
  photo: [
    on23('photo-jet', S.hub),
    on24('photo-lens', S.early),
  ],
  asleep: [
    on22('asleep-all', S.gaia, { found: '2026-12-02' }),
    on24('asleep-wake', S.quasars),
  ],
} satisfies Record<string, readonly Detail[]>;
