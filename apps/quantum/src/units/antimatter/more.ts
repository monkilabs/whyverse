import { checkedOn } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

const { detail } = checkedOn('2026-12-25');
const { detail: on26 } = checkedOn('2026-12-26');

export const MORE = {
  twin: [detail('twin-banana', S.symmetry)],
  meet: [detail('meet-gram', S.symmetry)],
  toponium: [on26('toponium-gold', S.topGold), on26('toponium-atom', S.topVelocity), on26('toponium-cousin', S.positronium)],
  left: [detail('left-galaxy', S.dolgov)],
  trap: [detail('trap-ride', S.cnn, { found: '2026-03-24' }), detail('trap-atom', S.daily)],
  higgs: [detail('higgs-2012', S.boson), detail('higgs-part', S.learn)],
} satisfies Record<string, readonly Detail[]>;
