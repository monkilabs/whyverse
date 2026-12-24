import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  stars: source('NASA: Stars', 'https://science.nasa.gov/universe/stars/'),
  types: source('NASA: Star types', 'https://science.nasa.gov/universe/stars/types/'),
  exostars: source('NASA: What stars host exoplanets?', 'https://science.nasa.gov/exoplanets/stars/'),
  lifeCycles: source('NASA Imagine the Universe: Life cycles of stars', 'https://imagine.gsfc.nasa.gov/educators/lifecycles/LC_main3.html'),
  ask: source('NASA: Ask an astrophysicist', 'https://imagine.gsfc.nasa.gov/ask_astro/stars.html'),
  proxima: source('NASA: Hubble’s shot of Proxima Centauri', 'https://science.nasa.gov/missions/hubble/hubbles-new-shot-of-proxima-centauri-our-nearest-neighbor/'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'stars',
  stops: [
    {
      id: 'cradle', toy: { kind: 'press', lasts: 14 },
      pieces: [
        piece('cradle-birth', S.stars, 'shout', 'left'),
        piece('cradle-count', S.stars, 'question', 'right'),
        piece('cradle-gas', S.stars, 'aside', 'right'),
      ],
      more: MORE.cradle,
    },
    {
      id: 'colours', toy: { kind: 'dial', start: 0.5 },
      pieces: [
        piece('colours-rule', S.stars, 'shout', 'right'),
        piece('colours-mass', S.stars, 'question', 'left'),
        piece('colours-price', S.stars, 'warn', 'left'),
      ],
      more: MORE.colours,
    },
    {
      id: 'dwarf', toy: { kind: 'press', lasts: 4 },
      pieces: [
        piece('dwarf-life', S.types, 'shout', 'left'),
        piece('dwarf-share', S.exostars, 'number', 'right'),
        piece('dwarf-near', S.proxima, 'plain', 'right'),
      ],
      more: MORE.dwarf,
    },
    {
      id: 'giant', toy: { kind: 'dial', start: 0.8 },
      pieces: [
        piece('giant-sun', S.ask, 'shout', 'right'),
        piece('giant-steps', S.types, 'steps', 'left'),
        piece('giant-calm', S.exostars, 'aside', 'left'),
      ],
      more: MORE.giant,
    },
    {
      id: 'nova', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('nova-who', S.types, 'warn', 'left'),
        piece('nova-iron', S.types, 'question', 'right'),
        piece('nova-you', S.types, 'shout', 'right'),
      ],
      more: MORE.nova,
    },
    {
      id: 'neutron', toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('neutron-gravity', S.lifeCycles, 'shout', 'right'),
        piece('neutron-size', S.lifeCycles, 'number', 'left'),
        piece('neutron-pulsar', S.types, 'question', 'left'),
        piece('neutron-gap', S.types, 'note', 'right'),
      ],
      more: MORE.neutron,
    },
  ],
  gameFact: fact('maker-real', S.stars),
};
