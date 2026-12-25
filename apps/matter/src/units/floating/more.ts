import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  cmb: source('ESA: Planck and the oldest light', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_and_the_cosmic_microwave_background'),
} as const;
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  zero: [
    on25('zero-mercury', S.chem),
    on24('zero-space', ALSO.cmb),
  ],
  pairs: [
    on25('pairs-computers', S.naru),
  ],
  float: [
    on25('float-1933', S.tribune),
  ],
  race: [
    on25('race-press', S.naru),
  ],
} satisfies Record<string, readonly Detail[]>;
