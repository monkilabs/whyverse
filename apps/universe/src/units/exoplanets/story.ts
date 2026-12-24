import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  exoplanets: source('NASA: Exoplanets', 'https://science.nasa.gov/exoplanets/'),
  gaia: source('Phys.org: Gaia’s new stars, exoplanets and black holes', 'https://phys.org/news/2026-12-gaia-stars-exoplanets-black-holes.html'),
  trappist: source('NASA: TRAPPIST-1', 'https://science.nasa.gov/exoplanets/trappist1/'),
  trappistWebb: source('NASA: What Webb reveals about TRAPPIST-1', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-webb-revealing-about-the-trappist-1-system/'),
  harvard: source('Harvard: Atmosphere on a distant, Earth-like planet', 'https://current.fas.harvard.edu/stories/harvard-scientists-detect-atmosphere-distant-earth-planet'),
  neighbours: source('NASA: Other stars, other worlds', 'https://science.nasa.gov/exoplanets/other-stars-other-worlds/'),
  lightYear: source('NASA: What is a light-year?', 'https://science.nasa.gov/exoplanets/what-is-a-light-year/'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'exoplanets',
  stops: [
    {
      id: 'crowd', toy: { kind: 'press', lasts: 2.6 },
      pieces: [
        piece('crowd-count', S.exoplanets, 'number', 'left'),
        piece('crowd-word', S.exoplanets, 'question', 'right'),
        piece('crowd-gaia', S.gaia, 'shout', 'right', { found: '2026-12-02' }),
      ],
      more: MORE.crowd,
    },
    {
      id: 'shadow', toy: { kind: 'dial', start: 0.6 },
      pieces: [
        piece('shadow-how', S.exoplanets, 'shout', 'right'),
        piece('shadow-size', S.exoplanets, 'question', 'left'),
        piece('shadow-aside', S.exoplanets, 'aside', 'left'),
      ],
      more: MORE.shadow,
    },
    {
      id: 'seven', toy: { kind: 'press', lasts: 9 },
      pieces: [
        piece('seven-rocky', S.trappistWebb, 'shout', 'left'),
        piece('seven-zone', S.trappist, 'question', 'right'),
        piece('seven-close', S.trappistWebb, 'note', 'right'),
      ],
      more: MORE.seven,
    },
    {
      id: 'air', toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('air-doubt', S.harvard, 'warn', 'left', { open: true }),
        piece('air-helium', S.harvard, 'shout', 'right', { found: '2026-07-01' }),
        piece('air-first', S.harvard, 'plain', 'right'),
      ],
      more: MORE.air,
    },
    {
      id: 'rogue', toy: { kind: 'dial', start: 0.3 },
      pieces: [
        piece('rogue-what', S.exoplanets, 'shout', 'left'),
        piece('rogue-aside', S.exoplanets, 'aside', 'right'),
      ],
      more: MORE.rogue,
    },
    {
      id: 'next', toy: { kind: 'press', lasts: 4 },
      pieces: [
        piece('next-far', S.neighbours, 'number', 'right'),
        piece('next-life', S.exoplanets, 'shout', 'left'),
        piece('next-jet', S.lightYear, 'question', 'left'),
      ],
      more: MORE.next,
    },
  ],
  gameFact: fact('hunter-real', S.trappist),
};
