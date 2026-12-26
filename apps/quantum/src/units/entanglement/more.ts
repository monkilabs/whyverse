import { checkedOn, source } from '@story/define';
import type { Detail } from '@story/types';

// What the button of each stop opens: small facts for whoever wants more. Their texts are in the catalogs, beside the others.

const S = {
  bell: source('Physics World: A quantum renaissance', 'https://physicsworld.com/a/a-quantum-renaissance/'),
  sat: source('Physics World: Entanglement over 1,200 km', 'https://physicsworld.com/a/entanglement-distributed-over-1200-km-by-quantum-satellite/'),
  tele: source('Physics World: Teleportation to a satellite', 'https://physicsworld.com/a/quantum-satellites-demonstrate-teleportation-and-encryption/'),
  nobel: source('Nobel Prize 2022: The story in plain words', 'https://www.nobelprize.org/prizes/physics/2022/popular-information/'),
  link: source('Caltech: Entanglement', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/entanglement'),
  secret: source('Caltech: Quantum cryptography', 'https://scienceexchange.caltech.edu/topics/quantum-science-explained/quantum-cryptography'),
  delft: source('TU Delft: Quantum repeaters', 'https://www.tudelft.nl/en/subsites/vision-teams/01a/basics-of-quantum-mechanics/quantum-repeaters'),
  york: source('Entanglement swapping on New York City fibres', 'https://arxiv.org/abs/2602.15653'),
  hold: source('Quantum teleportation toward the quantum internet', 'https://arxiv.org/abs/2607.25395'),
} as const;
const { detail: on23 } = checkedOn('2026-12-23');
const { detail: on24 } = checkedOn('2026-12-24');
const { detail: on26 } = checkedOn('2026-12-26');

export const MORE = {
  twins: [
    on24('twins-name', S.bell),
    on23('twins-whole', S.link),
  ],
  secret: [
    on24('secret-einstein', S.bell),
    on23('secret-loophole', S.nobel),
  ],
  far: [
    on24('far-space', S.sat),
    on24('far-teleport', S.tele),
  ],
  key: [
    on24('key-distance', S.tele),
    on23('key-nature', S.secret),
  ],
  net: [
    on26('net-york', S.york, { found: '2026-03-02' }),
    on26('net-years', S.delft),
    on26('net-hold', S.hold, { found: '2026-02-02' }),
  ],
} satisfies Record<string, readonly Detail[]>;
