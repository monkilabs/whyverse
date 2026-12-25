import { source } from '@story/define';

export const S = {
  leaks: source('Why does superfluid helium leak out of an open container?', 'https://arxiv.org/pdf/1103.0517'),
  ftl: source('FTLOScience: Liquid helium', 'https://ftloscience.com/liquid-helium-superfluid/'),
  keesom: source('From helium droplets to ultracold gases', 'https://arxiv.org/pdf/1703.06753'),
  world: source('World of Physics: What is a superfluid?', 'https://world-of-physics.com/blog/physics-of-superfluids-the-liquid-that-flows-without-friction/'),
  nasa: source('NASA: Why you don\'t implode', 'https://apod.nasa.gov/apod/ap030219.html'),
  three: source('Wikipedia: Superfluid helium-4', 'https://en.wikipedia.org/wiki/Fountain_effect'),
  nobel96: source('Nobel Prize 1996: Superfluid helium-3', 'https://www.nobelprize.org/prizes/physics/1996/press-release/'),
  nistBec: source('NIST: Bose-Einstein condensation', 'https://nvlpubs.nist.gov/nistpubs/sp958-lide/html/375-378.html'),
} as const;
