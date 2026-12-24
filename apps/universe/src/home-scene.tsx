import type { Scenes } from '@stage';
import { galaxy } from '@stage/things';

/** A galaxy like ours, seen from outside. A press sends a wave through it. */
const scenes: Scenes = {
  cover: {
    Thing: galaxy({
      arms: 4, twist: 2.8, stars: 60_000, spin: 0.35,
      change: 'float ring = exp(-pow((r - poked * 0.42) * 9.0, 2.0)) * step(poked, 4.0); light *= 1.0 + ring * 2.2; light += vec3(0.35, 0.75, 0.70) * ring * disk * 0.9;',
      move: /* glsl */ `
        vec3 move(vec3 p) {
          float out_ = length(p.xz), ring = exp(-pow((out_ - poked * 0.42) * 9.0, 2.0)) * step(poked, 4.0);
          vTint.rgb += ring * vec3(0.7, 0.9, 0.8);
          grow += ring * 0.9;
          p.y += ring * 0.05;
          return p;
        }`,
    }),
    radius: 1,
    room: 0.52,
    from: [0.12, 0.55, 0.9],
  },
};

export default scenes;
