import type { Backdrop, Scenes, ThingProps } from '@stage';
import { sheet, threads } from '@stage/things';
import { Box } from './scene/Box';
import { Coin } from './scene/Coin';

export const backdrop: Backdrop = 'motes';

/** Both sides of the coin at once: threads of gold and of steel around it, as long as nobody has looked. */
const BOTH = threads({
  count: 190, points: 70, width: 0.0042, strength: 1.7, colour: (random) => (random() < 0.5 ? '#ee9b3a' : '#5fb8b4'),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float seen = poked < 5.0 ? smoothstep(0.1, 0.8, poked) * smoothstep(5.0, 4.2, poked) : 0.0;
      // Each thread is a piece of the way that one point of the rim has just taken.
      float up = luck.x * 2.0 - 1.0, r = sqrt(1.0 - up * up) * (0.7 + 0.12 * luck.w);
      float a = luck.y * 6.2832 + time * (2.4 + luck.z * 1.6) - (1.0 - s) * (0.5 + luck.z * 1.3);
      vTint.a = s * s * (0.25 + 0.6 * luck.w) * (1.0 - seen) * smoothstep(1.0, 0.94, s);
      float puff = 1.0 + seen * 0.5;
      return vec3(cos(a) * r, up * (0.72 + 0.1 * luck.w), sin(a) * r) * puff;
    }`,
});

/** Not put `together`: whichever way a hand has turned it, a coin that stops shows us its face. */
const Toss = (props: ThingProps) => <><Coin {...props} /><BOTH {...props} /></>;

const scenes: Scenes = {
  coin: { Thing: Toss, radius: 1, room: 0.74, from: [0, 0.1, 1] },
  mix: {
    Thing: sheet({
      size: 1.15, colours: ['#7a2408', '#063c47', '#94d2bd'], high: 0.085, lines: 0, glow: 0.12,
      rise: /* glsl */ `
        float rise(vec2 p) {
          // Two waves in one sheet: how much of each, the dial decides.
          float a = sqrt(1.0 - dial), b = sqrt(dial);
          float one = sin(dot(p, vec2(0.9, 0.44)) * 22.0 - time * 3.0), two = sin(length(p) * 30.0 - time * 4.0);
          return (a * one + b * two) * 0.07 * smoothstep(1.05, 0.5, length(p)) + 0.0025 * sin(p.x * 41.0 + p.y * 23.0 + time);
        }`,
    }),
    radius: 1, room: 0.95, middle: [0, -0.08], from: [0.1, 0.52, 0.85],
  },
  cat: { Thing: Box, radius: 1, room: 0.98, from: [-0.36, 0.24, 0.9] },
};

export default scenes;
