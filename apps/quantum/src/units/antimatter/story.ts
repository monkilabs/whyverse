import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');
const { piece: on26 } = checkedOn('2026-12-26');

export const STORY: Story = {
  id: 'antimatter',
  stops: [
    {
      id: 'twin',
      toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('twin-1932', S.worldof, 'shout', 'left'),
        piece('twin-why', S.worldof, 'why', 'right'),
        piece('twin-all', S.antiproton, 'aside', 'right'),
      ],
      more: MORE.twin,
    },
    {
      id: 'meet',
      toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('meet-light', S.cds, 'shout', 'right'),
        piece('meet-why', S.particleConservation, 'why', 'left'),
        piece('meet-pet', S.tribune, 'question', 'left'),
        piece('meet-back', S.planetpast, 'aside', 'left'),
      ],
      more: MORE.meet,
    },
    {
      id: 'toponium',
      toy: { kind: 'dial', start: 0 },
      pieces: [
        on26('toponium-time', S.topReview, 'shout', 'left'),
        on26('toponium-vanish', S.topReview, 'question', 'left'),
        on26('toponium-why', S.topVelocity, 'why', 'right'),
        on26('toponium-extra', S.topAtlas, 'number', 'right', { found: '2025-07-08' }),
        on26('toponium-sure', S.topTwo, 'question', 'right', { open: true }),
      ],
      more: MORE.toponium,
    },
    {
      id: 'left',
      toy: { kind: 'press', lasts: 10 },
      pieces: [
        piece('left-pairs', S.cds, 'shout', 'right'),
        piece('left-why', S.cds, 'why', 'left', { open: true }),
        piece('left-billion', S.cern, 'number', 'left'),
      ],
      more: MORE.left,
    },
    {
      id: 'trap',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('trap-truck', S.road, 'shout', 'left', { found: '2026-03-24' }),
        piece('trap-why', S.motionCharged, 'why', 'right'),
        piece('trap-fall', S.alpha, 'question', 'right'),
      ],
      more: MORE.trap,
    },
    {
      id: 'higgs',
      toy: { kind: 'dial', start: 1 },
      pieces: [
        piece('higgs-field', S.higgs, 'shout', 'right'),
        piece('higgs-why', S.zigzag, 'why', 'left'),
        piece('higgs-without', S.boson, 'question', 'left'),
      ],
      more: MORE.higgs,
    },
  ],
  gameFact: fact('game-bend', S.worldof),
};
