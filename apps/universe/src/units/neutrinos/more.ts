import { checkedOn } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

const { detail } = checkedOn('2026-12-25');

export const MORE = {
  through: [detail('through-own', S.nobel15), detail('through-pauli', S.kamiokande)],
  sun: [detail('sun-proof', S.kamiokande), detail('sun-night', S.tribune)],
  change: [detail('change-stars', S.nobel15), detail('change-tau', S.primer)],
  ice: [detail('ice-day', S.courier), detail('ice-new', S.wiki, { found: '2026-02-15' })],
  far: [detail('far-early', S.sn1987), detail('far-milky', S.courier)],
} satisfies Record<string, readonly Detail[]>;
