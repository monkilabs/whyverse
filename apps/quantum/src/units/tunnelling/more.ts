import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  nobel: source('Nobel Prize 2025: The story in plain words', 'https://www.nobelprize.org/prizes/physics/2025/popular-information/'),
  nist: source('NIST: Five concepts of quantum mechanics', 'https://www.nist.gov/blogs/taking-measure/5-concepts-can-help-you-understand-quantum-mechanics-and-technology-without'),
  sun: source('NASA: Sun facts', 'https://science.nasa.gov/sun/facts'),
  back: source('Nobel Prize 2025: Scientific background', 'https://www.nobelprize.org/uploads/2025/10/advanced-physicsprize2025.pdf'),
  stm: source('IBM: The scanning tunnelling microscope', 'https://www.ibm.com/history/scanning-tunneling-microscope'),
  nistm: source('NIST: The scanning tunnelling microscope', 'https://www.nist.gov/pml/scanning-tunneling-microscope/scanning-tunneling-microscope-introduction'),
} as const;
const { detail: on22 } = checkedOn('2026-12-22');
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');

export const MORE = {
  wall: [
    on23('wall-decay', S.nobel),
    on24('wall-leak', S.nist),
  ],
  sun: [
    on22('sun-hot-enough', S.sun),
    on23('sun-long', S.back),
  ],
  needle: [
    on23('needle-push', S.stm),
    on23('needle-tip', S.stm),
    on23('needle-seen', S.nistm),
  ],
  hand: [
    on23('hand-wait', S.nobel),
    on23('hand-portions', S.nobel),
  ],
} satisfies Record<string, readonly Detail[]>;
