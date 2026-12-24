import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  types: source('NASA: Spectroscopy 101, types of spectra', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-types-of-spectra-and-spectroscopy/'),
  light: source('NASA: Spectroscopy 101, light and matter', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-light-and-matter/'),
  jumps: source('NASA: Spectroscopy 101, how absorption works', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-how-absorption-and-emission-spectra-work/'),
  helium: source('NASA: Helios and helium', 'https://science.nasa.gov/image-article/apod-2001-january-20-helios-helium/'),
  mom: source('NASA: Webb pushes the boundary closer to the Big Bang', 'https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/'),
  mirrors: source('NASA: Webb’s mirrors', 'https://science.nasa.gov/mission/webb/webbs-mirrors/'),
  time: source('NASA: Time travel, observing cosmic history', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/time-travel-observing-cosmic-history/'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'how-we-know',
  stops: [
    {
      id: 'prism', toy: { kind: 'dial', start: 0.6 },
      pieces: [
        piece('prism-white', S.light, 'shout', 'left'),
        piece('prism-name', S.types, 'question', 'right'),
        piece('prism-more', S.light, 'aside', 'right'),
      ],
      more: MORE.prism,
    },
    {
      id: 'lines', toy: { kind: 'press', lasts: 0, again: true },
      pieces: [
        piece('lines-idea', S.jumps, 'shout', 'right'),
        piece('lines-helium', S.helium, 'question', 'left'),
        piece('lines-far', S.types, 'note', 'left'),
      ],
      more: MORE.lines,
    },
    {
      id: 'shift', toy: { kind: 'dial', start: 0.35 },
      pieces: [
        piece('shift-what', S.types, 'shout', 'left'),
        piece('shift-use', S.types, 'question', 'right'),
        piece('shift-word', S.mom, 'warn', 'right'),
      ],
      more: MORE.shift,
    },
    {
      id: 'mirror', toy: { kind: 'dial', start: 1 },
      pieces: [
        piece('mirror-parts', S.mirrors, 'shout', 'right'),
        piece('mirror-size', S.mirrors, 'number', 'left'),
        piece('mirror-why', S.mirrors, 'question', 'left'),
      ],
      more: MORE.mirror,
    },
    {
      id: 'past', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('past-star', S.time, 'shout', 'left'),
        piece('past-table', S.time, 'steps', 'right'),
        piece('past-aside', S.time, 'aside', 'right'),
      ],
      more: MORE.past,
    },
  ],
  gameFact: fact('reader-real', S.types),
};
