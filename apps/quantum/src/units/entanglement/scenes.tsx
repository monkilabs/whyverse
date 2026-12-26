import type { Backdrop, Scenes } from '@stage';
import { galaxy, together } from '@stage/things';
import { Fibre } from './scene/Fibre';
import { Filters } from './scene/Filters';
import { net } from './scene/net';
import { FarPair, Pair } from './scene/Pair';

export const backdrop: Backdrop = 'motes';

const scenes: Scenes = {
  twins: { Thing: Pair, radius: 1, room: 0.88, from: [0, 0.16, 1] },
  secret: { Thing: Filters, radius: 1, room: 1, middle: [0.08, -0.26], from: [0.42, 0.24, 0.86] },
  // Between the two, when they are far apart: a whole galaxy.
  far: { Thing: together(galaxy({ arms: 2, twist: 3.1, radius: 0.72, stars: 16_000, tilt: [0.35, 0, 0.1], spin: 0.4, shown: 'smoothstep(0.3, 0.95, dial)', move: 'vec3 move(vec3 p) { vTint.a *= smoothstep(0.3, 0.95, dial); return p; }' }), FarPair), radius: 1, room: 0.93, from: [0, 0.25, 0.97] },
  key: { Thing: Fibre, radius: 1, room: 1.15, middle: [-0.1, 0], from: [-0.5, 0.3, 0.87] },
  net: { Thing: net, radius: 1, room: 1.02, from: [0.12, 0.34, 1] },
};

export default scenes;
