import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  spacePlace: source('NASA Space Place: What is a gravitational wave?', 'https://spaceplace.nasa.gov/gravitational-waves/en/'),
  first: source('LIGO: GW150914, the first detection', 'https://ligo.org/detections/gw150914/'),
  detector: source('LIGO: The detectors in 2015', 'https://ligo.org/science-summaries/GW150914Detector/'),
  tenYears: source('LIGO: Ten years later', 'https://ligo.org/ten-years-later-ligo-is-a-black-hole-hunting-machine/'),
  catalogue: source('LIGO: The newest catalogue of detections', 'https://ligo.org/detections/o4b-catalog/'),
  spacetimeGravity: source('OpenStax Astronomy: Spacetime and Gravity', 'https://openstax.org/books/astronomy-2e/pages/24-2-spacetime-and-gravity'),
  gravitationalWave: source('OpenStax Astronomy: Gravitational Wave Astronomy', 'https://openstax.org/books/astronomy-2e/pages/24-7-gravitational-wave-astronomy'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'gravitational-waves',
  stops: [
    {
      id: 'ripple', toy: { kind: 'press', lasts: 5 },
      pieces: [
        piece('ripple-what', S.spacePlace, 'shout', 'left'),
        on25('ripple-why', S.spacetimeGravity, 'why', 'right'),
        piece('ripple-you', S.spacePlace, 'aside', 'right'),
      ],
      more: MORE.ripple,
    },
    {
      id: 'pair', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('pair-first', S.first, 'shout', 'right'),
        on25('pair-why', S.gravitationalWave, 'why', 'left'),
        piece('pair-when', S.spacePlace, 'number', 'left'),
      ],
      more: MORE.pair,
    },
    {
      id: 'ligo', toy: { kind: 'press', lasts: 6.5 },
      pieces: [
        piece('ligo-tiny', S.tenYears, 'shout', 'left'),
        on25('ligo-why', S.gravitationalWave, 'why', 'right'),
        piece('ligo-arms', S.detector, 'number', 'right'),
        piece('ligo-aside', S.detector, 'aside', 'right'),
      ],
      more: MORE.ligo,
    },
    {
      id: 'catch', toy: { kind: 'dial', start: 1 },
      pieces: [
        piece('catch-count', S.catalogue, 'shout', 'right', { found: '2026-05-26' }),
        on25('catch-why', S.gravitationalWave, 'why', 'left'),
      ],
      more: MORE.catch,
    },
  ],
  gameFact: fact('chirp-real', S.first),
};
