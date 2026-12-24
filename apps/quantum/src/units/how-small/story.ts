import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  alice: source('CERN: ALICE', 'https://home.cern/science/experiments/alice/'),
  nano: source('National Nanotechnology Initiative: Just how small is “nano”?', 'https://www.nano.gov/about-nanotechnology/just-how-small-is-nano'),
  levels: source('US Department of Energy: Quantum mechanics', 'https://www.energy.gov/science/doe-explainsquantum-mechanics'),
  strong: source('US Department of Energy: The strong force', 'https://www.energy.gov/science/doe-explainsthe-strong-force'),
  glue: source('CERN: The other 99%', 'https://home.cern/other-99/'),
  point: source('CERN: CMS looks deep inside quarks', 'https://home.cern/cms-looks-deep-inside-quarks/'),
  physics: source('CERN: Physics', 'https://home.cern/science/physics/'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');

export const STORY: Story = {
  id: 'how-small',
  stops: [
    {
      id: 'atoms', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('atoms-all', S.alice, 'shout', 'left'),
        piece('atoms-hair', S.nano, 'question', 'right'),
        piece('atoms-aside', S.nano, 'aside', 'right'),
      ],
      more: MORE.atoms,
    },
    {
      id: 'cloud', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('cloud-not', S.alice, 'shout', 'right'),
        piece('cloud-dots', S.levels, 'question', 'left'),
        piece('cloud-shapes', S.levels, 'plain', 'left'),
      ],
      more: MORE.cloud,
    },
    {
      id: 'core', toy: { kind: 'press', lasts: 8.6 },
      pieces: [
        piece('core-size', S.strong, 'number', 'left'),
        piece('core-parts', S.alice, 'plain', 'right'),
        piece('core-empty', S.alice, 'warn', 'right'),
      ],
      more: MORE.core,
    },
    {
      id: 'quarks', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('quarks-three', S.strong, 'shout', 'right'),
        piece('quarks-mass', S.glue, 'question', 'left'),
        piece('quarks-alone', S.alice, 'note', 'left'),
      ],
      more: MORE.quarks,
    },
    {
      id: 'end', toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('end-point', S.point, 'shout', 'left'),
        piece('end-aside', S.physics, 'aside', 'right', { open: true }),
      ],
      more: MORE.end,
    },
  ],
  gameFact: fact('zoom-real', S.nano),
};
