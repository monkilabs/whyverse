import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  safety: source('NASA: Black hole safety brochure', 'https://assets.science.nasa.gov/content/dam/science/astro/universe/2023/09/black_hole_safety_brochure_web_final.pdf'),
  hubble: source('NASA: Hubble and black holes', 'https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-black-holes/'),
  sizes: source('NASA: The universe’s biggest black holes', 'https://www.nasa.gov/universe/nasa-animation-sizes-up-the-universes-biggest-black-holes/'),
  seeing: source('NASA: Seeing the invisible', 'https://science.nasa.gov/universe/stories/quick-reads/black-holes-seeing-the-invisible/'),
  horizon: source('Event Horizon Telescope: Science', 'https://eventhorizontelescope.org/science'),
  dive: source('NASA: A flight into a black hole', 'https://science.nasa.gov/svs/nasa-black-hole-visualization-takes-viewers-beyond-the-brink/'),
  gaia: source('ESA: Gaia reveals 23 dormant black holes', 'https://www.esa.int/media/about-us/directorates/science/gaia/gaia-s-new-data-release-reveals-23-dormant-black-holes'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'black-holes',
  stops: [
    {
      id: 'hole', toy: { kind: 'dial', start: 0.5 },
      pieces: [
        piece('hole-what', S.safety, 'shout', 'left'),
        piece('hole-horizon', S.sizes, 'question', 'right'),
        piece('hole-size', S.safety, 'warn', 'right'),
        piece('hole-disk', S.dive, 'pin', 'right', { spot: [-0.55, -0.62] }),
      ],
      more: MORE.hole,
    },
    {
      id: 'fall', toy: { kind: 'press', lasts: 5 },
      pieces: [
        piece('fall-how', S.hubble, 'shout', 'right'),
        piece('fall-word', S.hubble, 'question', 'left'),
        piece('fall-aside', S.hubble, 'aside', 'left'),
        piece('fall-jets', S.hubble, 'plain', 'right'),
      ],
      more: MORE.fall,
    },
    {
      id: 'calm', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('calm-suck', S.safety, 'shout', 'left'),
        piece('calm-sun', S.safety, 'question', 'right'),
      ],
      more: MORE.calm,
    },
    {
      id: 'heart', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('heart-stars', S.seeing, 'question', 'right'),
        piece('heart-mass', S.sizes, 'number', 'left'),
        piece('heart-far', S.sizes, 'aside', 'left'),
      ],
      more: MORE.heart,
    },
    {
      id: 'photo', toy: { kind: 'dial', start: 0.75 },
      pieces: [
        piece('photo-when', S.seeing, 'shout', 'left'),
        piece('photo-how', S.horizon, 'question', 'right'),
        piece('photo-shadow', S.sizes, 'note', 'right'),
      ],
      more: MORE.photo,
    },
    {
      id: 'asleep', toy: { kind: 'press', lasts: 5 },
      pieces: [
        piece('asleep-gaia', S.gaia, 'shout', 'right', { found: '2026-12-02' }),
        piece('asleep-how', S.gaia, 'question', 'left'),
      ],
      more: MORE.asleep,
    },
  ],
  gameFact: fact('bend-real', S.sizes),
};
