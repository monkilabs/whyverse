import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  quasars: source('NASA: Quasars, seen by Hubble', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-quasars/'),
  early: source('NASA: The brightest quasar of the early universe', 'https://science.nasa.gov/missions/hubble/nasas-hubble-helps-astronomers-uncover-the-brightest-quasar-in-the-early-universe/'),
  best: source('NASA: The best image of quasar 3C 273', 'https://science.nasa.gov/missions/hubble/nasas-hubble-gets-the-best-image-of-bright-quasar-3c-273/'),
  first: source('NASA: Hubble’s closest look at a quasar', 'https://science.nasa.gov/missions/hubble/nasas-hubble-takes-the-closest-ever-look-at-a-quasar/'),
  tsunami: source('NASA: Quasar tsunamis', 'https://science.nasa.gov/missions/hubble/quasar-tsunamis-rip-across-galaxies/'),
  heavy: source('LIGO: The heaviest pair of black holes', 'https://ligo.org/detections/gw231123/'),
  webb: source('NASA: Webb and the early universe', 'https://science.nasa.gov/mission/webb/early-universe/'),
  gal: source('NASA: Galaxies', 'https://science.nasa.gov/universe/galaxies/'),
  anim: source('NASA: The sizes of black holes', 'https://www.nasa.gov/universe/nasa-animation-sizes-up-the-universes-biggest-black-holes/'),
  gaia: source('Phys.org: Gaia’s new map of the galaxy', 'https://phys.org/news/2026-12-gaia-unveils-billion-star-galaxy.html'),
  ask: source('NASA: Ask an astrophysicist', 'https://imagine.gsfc.nasa.gov/ask_astro/stars.html'),
  mirror: source('NASA: Webb’s mirrors', 'https://science.nasa.gov/mission/webb/webbs-mirrors/'),
} as const;
const { detail: on22 } = checkedOn('2026-12-22');
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  milky: [
    on23('milky-year', S.gal),
    on23('milky-where', S.gal),
    on23('milky-laps', S.gal),
    on23('milky-centre', S.anim),
    on22('milky-map', S.gaia, { found: '2026-12-02' }),
  ],
  shapes: [
    on23('shapes-aside', S.gal),
    on24('shapes-hearts', S.quasars),
    on24('shapes-wind', S.tsunami),
  ],
  meet: [
    on23('meet-when', S.ask),
    on24('meet-holes', S.heavy),
  ],
  deep: [
    on24('deep-quasar', S.early),
    on24('deep-brightest', S.best),
    on24('deep-lens', S.webb),
  ],
  dots: [
    on24('dots-before', S.first),
    on23('dots-eye', S.mirror),
  ],
} satisfies Record<string, readonly Detail[]>;
