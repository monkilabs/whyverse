import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';
import { S } from './sources';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const ALSO = {
  cmb: source('ESA: Planck and the oldest light', 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_and_the_cosmic_microwave_background'),
  laser: source('CERN: Atoms from the cold', 'https://home.cern/events/massimo-inguscio-atoms-cold-measurement-time-quantum-computing'),
} as const;
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on25 } = checkedOn('2026-12-25');

export const MORE = {
  cup: [
    on24('cup-space', ALSO.cmb),
  ],
  leak: [
    on25('leak-gap', S.ftl),
  ],
  whirl: [
    on25('whirl-zero', S.ftl),
  ],
  wave: [
    on25('wave-brother', S.three),
    on24('wave-laser', ALSO.laser),
  ],
} satisfies Record<string, readonly Detail[]>;
