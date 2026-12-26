import type { Backdrop, Scenes } from '@stage';
import { Arrows } from './scene/Arrows';
import { Bars } from './scene/Bars';
import { CompassWalk } from './scene/Compass';
import { Iron } from './scene/Iron';

export const backdrop: Backdrop = 'motes';

const scenes: Scenes = {
  spins: { Thing: Arrows, radius: 1, room: 1.02, from: [0.35, 0.18, 1] },
  half: { Thing: Bars, radius: 1, room: 0.98, from: [0.15, 0.25, 1] },
  patches: { Thing: Iron, radius: 1, room: 1.31, middle: [0.16, 0], from: [-0.18, 0.16, 1] },
  earth: { Thing: CompassWalk, radius: 1, room: 1.28, middle: [-0.14, 0], from: [0.42, 0.22, 1] },
};

export default scenes;
