import type { Backdrop, Scenes } from '@stage';
import { carved, threads, together } from '@stage/things';
import { Chandelier } from './scene/Chandelier';
import { Clock } from './scene/Clock';
import { giant } from './scene/giant';
import { guests } from './scene/guests';
import { Phone } from './scene/Phone';
import { Qubit } from './scene/Qubit';

export const backdrop: Backdrop = 'motes';

/** Empty space, looked at closer and closer: smooth, then rough, then perhaps foam. */
const FOAM = carved({
  steps: 96, shine: 1.1, spin: 0.7,
  shape: /* glsl */ `
    /* A surface without edges that winds through all of space, and the same bent out of step. */
    float maze(vec3 q) { return dot(sin(q), cos(q.yzx)); }
    float shape(vec3 p) {
      float rough = smoothstep(0.12, 0.6, dial), wild = smoothstep(0.5, 1.0, dial);
      float r = length(p);
      if (r > 0.99) return r - 0.95;
      vec3 q = p + 0.10 * rough * sin(p.zxy * 4.1 + time * vec3(0.21, 0.17, 0.13));
      float d = r - 0.76 - rough * (0.050 * maze(q * 4.6 + time * 0.12) + 0.022 * maze(q.yzx * 10.0 - time * 0.2) + 0.008 * maze(q * 23.0));
      // Holes and handles, more and more of them, large and small.
      float hole = (maze(q * 6.6 + 1.7) - mix(1.7, 0.16, wild)) / 6.6, small_ = (maze(q.zxy * 15.0 + time * 0.3) - mix(1.75, 0.62, wild)) / 15.0;
      d = -melt(-d, -hole, 0.07 * wild + 0.001);
      return -melt(-d, -small_, 0.03 * wild + 0.001) * 0.62;
    }`,
  skin: /* glsl */ `
    vec3 skin(vec3 p, vec3 n) {
      float wild = smoothstep(0.5, 1.0, dial), r = length(p);
      vec3 c = mix(vec3(0.02, 0.26, 0.30), vec3(0.34, 0.62, 0.55), smoothstep(0.55, 0.92, r));
      // Inside it glows.
      c = mix(c, vec3(1.0, 0.36, 0.06) * 1.5, wild * smoothstep(0.66, 0.36, r));
      vec3 net = abs(fract(p * 7.0) - 0.5); float line = smoothstep(0.02, 0.005, min(net.x, min(net.y, net.z)));
      return c + vec3(0.35, 0.6, 0.5) * line * 0.35 * (1.0 - wild);
    }`,
});
/** Bits that split off and are gone at once. */
const SPARKS = threads({
  count: 260, points: 18, width: 0.004, strength: 2, colour: (random) => (random() < 0.5 ? '#ee9b52' : '#94d2bd'),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float wild = smoothstep(0.45, 1.0, dial), t = fract(time * (0.4 + luck.x) + luck.y);
      float up = luck.z * 2.0 - 1.0, a = luck.w * 6.2832 + time * 0.07;
      vec3 way = vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up));
      vec3 side = normalize(cross(way, vec3(0.3, 1.0, 0.2)));
      float arc = s * 3.14159;
      vTint.a = wild * sin(t * 3.14159) * 0.9;
      return way * (0.78 + sin(arc) * 0.13 * t) + side * (s - 0.5) * 0.13;
    }`,
});

const scenes: Scenes = {
  pocket: { Thing: Phone, radius: 1, room: 0.78, from: [-0.6, 0.2, 0.78] },
  clock: { Thing: Clock, radius: 1, room: 0.94, from: [0.28, 0.16, 0.95] },
  qubit: { Thing: Qubit, radius: 1, room: 0.94, from: [0.3, 0.25, 0.9] },
  giant: { Thing: giant, radius: 1, room: 1.08, middle: [0, 0], from: [0.12, 0.66, 0.74] },
  guests: { Thing: guests, radius: 1, room: 1.02, from: [0.3, 0.3, 0.9] },
  computer: { Thing: Chandelier, radius: 1, room: 0.9, from: [0.1, -0.04, 0.99] },
  open: { Thing: together(FOAM, SPARKS), radius: 1, room: 0.88 },
};

export default scenes;
