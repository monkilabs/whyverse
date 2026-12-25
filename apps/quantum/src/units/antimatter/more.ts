import { checkedOn } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

const { detail } = checkedOn('2026-12-25');

export const MORE = {
  twin: [detail('twin-dirac', S.tribune), detail('twin-banana', S.symmetry)],
  meet: [detail('meet-gram', S.symmetry)],
  left: [detail('left-galaxy', S.dolgov)],
  trap: [detail('trap-ride', S.cnn, { found: '2026-03-24' }), detail('trap-atom', S.daily)],
  higgs: [detail('higgs-part', S.learn), detail('higgs-weak', S.heavier)],
} satisfies Record<string, readonly Detail[]>;
