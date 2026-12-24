import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  stars: source('NASA: Stars', 'https://science.nasa.gov/universe/stars/'),
  types: source('NASA: Star types', 'https://science.nasa.gov/universe/stars/types/'),
  hist: source('NASA: Cosmic history', 'https://science.nasa.gov/universe/overview/'),
  quasars: source('NASA: Quasars, seen by Hubble', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-quasars/'),
  weird: source('NASA: Neutron stars are weird', 'https://science.nasa.gov/universe/stories/quick-reads/neutron-stars-are-weird/'),
  crab: source('NASA: The Crab Nebula in motion', 'https://science.nasa.gov/missions/hubble/hubble-astronomers-unveil-crab-nebula-the-movie/'),
  neutron: source('NASA Imagine the Universe: Neutron stars', 'https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html'),
  early: source('NASA: Webb and the early universe', 'https://science.nasa.gov/mission/webb/early-universe/'),
  planets: source('NASA: Mercury facts', 'https://science.nasa.gov/mercury/facts'),
  fusion: source('Nobel Prize 2025: Scientific background', 'https://www.nobelprize.org/uploads/2025/10/advanced-physicsprize2025.pdf'),
  light: source('NASA Webb: Light and matter', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-light-and-matter/'),
  spectra: source('NASA Webb: Types of spectra', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-types-of-spectra-and-spectroscopy/'),
  neighbour: source('NASA: Other stars, other worlds', 'https://science.nasa.gov/exoplanets/other-stars-other-worlds/'),
  trappist: source('NASA: TRAPPIST-1', 'https://science.nasa.gov/exoplanets/trappist1/'),
  pulsars: source('NASA: Pulsars, seen by Hubble', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-pulsars/'),
  glitch: source('NASA: A neutron star that slowed down', 'https://science.nasa.gov/svs/nasas-swift-catches-an-anti-glitch-from-a-neutron-star/'),
  magnetars: source('NASA: Magnetars in the sky', 'https://science.nasa.gov/image-article/apod-2004-november-26-magnetars-in-the-sky/'),
  horrors: source('NASA: Galaxy of horrors', 'https://science.nasa.gov/exoplanets/immersive/galaxy-of-horrors/'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  cradle: [
    on24('cradle-hydrogen', S.hist),
    on24('cradle-planets', S.planets),
    on23('cradle-fire', S.fusion),
  ],
  colours: [
    on23('colours-blue', S.light),
    on23('colours-lives', S.stars),
    on23('colours-thermometer', S.spectra),
  ],
  dwarf: [
    on23('dwarf-first', S.types),
    on23('dwarf-planets', S.trappist),
    on23('dwarf-proxima', S.neighbour),
  ],
  giant: [
    on23('giant-carbon', S.types),
    on23('giant-cinder', S.stars),
  ],
  nova: [
    on24('nova-crab', S.crab),
    on24('nova-left', S.weird),
    on24('nova-lens', S.early),
  ],
  neutron: [
    on24('neutron-sugar', S.neutron),
    on24('neutron-lighthouses', S.pulsars),
    on24('neutron-fast', S.glitch),
    on24('neutron-slow', S.pulsars),
    on24('neutron-crab', S.crab),
    on24('neutron-magnetars', S.magnetars),
    on24('neutron-glitch', S.glitch),
    on24('neutron-planets', S.horrors),
    on24('neutron-quasars', S.quasars),
  ],
} satisfies Record<string, readonly Detail[]>;
