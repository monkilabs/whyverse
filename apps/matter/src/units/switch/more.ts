import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
} as const;
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  between: [
    on25('between-sand', S.sim),
  ],
  gate: [
    on25('gate-fast', S.limits),
    on24('gate-leak', ALSO.nist),
  ],
  chip: [
    on25('chip-most', S.wiki),
    on25('chip-phone', S.orbis),
  ],
  first: [
    on25('first-tubes', S.yahoo),
  ],
} satisfies Record<string, readonly Detail[]>;
