import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'antimatter',
  stops: [
    {
      id: 'twin',
      toy: { kind: 'press', lasts: 6 },
      pieces: [piece('twin-1932', S.worldof, 'shout', 'left'), piece('twin-same', S.cern, 'question', 'right'), piece('twin-all', S.antiproton, 'aside', 'right')],
      more: MORE.twin,
    },
    {
      id: 'meet',
      toy: { kind: 'press', lasts: 6 },
      pieces: [piece('meet-light', S.cds, 'shout', 'left'), piece('meet-pet', S.tribune, 'question', 'right'), piece('meet-back', S.planetpast, 'aside', 'right')],
      more: MORE.meet,
    },
    {
      id: 'left',
      toy: { kind: 'press', lasts: 10 },
      pieces: [piece('left-pairs', S.cds, 'shout', 'left'), piece('left-billion', S.cern, 'number', 'right'), piece('left-why', S.cds, 'warn', 'right', { open: true })],
      more: MORE.left,
    },
    {
      id: 'trap',
      toy: { kind: 'press', lasts: 7 },
      pieces: [piece('trap-truck', S.road, 'shout', 'left', { found: '2026-03-24' }), piece('trap-fall', S.alpha, 'question', 'right'), piece('trap-empty', S.world, 'aside', 'right')],
      more: MORE.trap,
    },
    {
      id: 'higgs',
      toy: { kind: 'dial', start: 1 },
      pieces: [piece('higgs-field', S.higgs, 'shout', 'left'), piece('higgs-without', S.boson, 'question', 'right'), piece('higgs-2012', S.boson, 'number', 'right')],
      more: MORE.higgs,
    },
  ],
  gameFact: fact('game-bend', S.worldof),
};
