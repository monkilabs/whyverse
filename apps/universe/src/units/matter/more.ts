import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  planck: source('ESA: Planck’s picture of the universe', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_reveals_an_almost_perfect_Universe'),
  hist: source('NASA: Cosmic history', 'https://science.nasa.gov/universe/overview/'),
  desi: source('Berkeley Lab: DESI finishes its map', 'https://newscenter.lbl.gov/2026/04/15/desi-completes-planned-3d-map-of-the-universe-and-continues-exploring/'),
  early: source('NASA: Webb and the early universe', 'https://science.nasa.gov/mission/webb/early-universe/'),
  lens: source('NASA: The brightest quasar of the early universe', 'https://science.nasa.gov/missions/hubble/nasas-hubble-helps-astronomers-uncover-the-brightest-quasar-in-the-early-universe/'),
  nuclei: source('US Department of Energy: Nuclei', 'https://www.energy.gov/science/doe-explainsnuclei'),
  glue: source('CERN: The other 99%', 'https://home.cern/other-99/'),
  blocks: source('NASA: Building blocks', 'https://science.nasa.gov/universe/overview/building-blocks/'),
  beyond: source('NASA: Beyond Einstein', 'https://assets.science.nasa.gov/content/dam/science/astro/programs/physics-of-the-cosmos/documents/brochures-factsheets/heritage/Beyond-Einstein.pdf'),
  webb: source('NASA: Webb and the quasars', 'https://science.nasa.gov/missions/webb/nasas-webb-will-use-quasars-to-unlock-the-secrets-of-the-early-universe/'),
  mom: source('NASA: Webb and the galaxy MoM-z14', 'https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/'),
} as const;
const { detail: on22 } = checkedOn('2026-12-22');
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  share: [
    on24('share-first', S.hist),
    on24('share-empty', S.nuclei),
    on23('share-glue', S.glue),
  ],
  dark: [
    on23('dark-two', S.blocks),
    on24('dark-lens', S.lens),
  ],
  web: [
    on24('web-seeds', S.planck),
    on22('web-map', S.desi),
    on22('web-early', S.mom),
  ],
  push: [
    on24('push-two', S.planck, { open: true }),
    on24('push-late', S.beyond),
    on24('push-supernova', S.early),
  ],
  doubt: [
    on24('doubt-quasars', S.webb),
    on22('doubt-goes-on', S.desi, { found: '2026-04-14' }),
  ],
} satisfies Record<string, readonly Detail[]>;
