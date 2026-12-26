import type { Backdrop, Scenes } from '@stage';
import { bell, inBall, sheet, specks, together, volume } from '@stage/things';
import { Bench, Pier } from './scene/Screen';

export const backdrop: Backdrop = 'motes';

const MOST = 9000;

/** Where an electron lands behind two openings, from -1 to 1: often where the waves add up, never where they cancel. */
function landing(random: () => number): number {
  for (;;) {
    const x = random() * 2 - 1;
    if (random() < Math.cos(x * 13) ** 2 * Math.exp(-((x * 1.55) ** 2))) return x;
  }
}

/** Dots on the screen. The first number is where they land unwatched, the last where they land when somebody looks. */
const dots = (watched: boolean) =>
  specks({
    count: MOST,
    make: (random, i) => ({
      at: [landing(random), (random() - 0.5) * 1.42, (random() < 0.5 ? -0.27 : 0.27) + bell(random) * 0.12],
      colour: watched ? '#ffb866' : '#a8efdc', size: 0.017, strength: 0.0002 + i / MOST,
    }),
    move: /* glsl */ `
      vec3 move(vec3 p) {
        float order = vTint.a;
        ${watched
          ? `float look_ = poked < 40.0 ? smoothstep(0.2, 2.2, poked - seed * 1.6) : 0.0;
             float x = mix(p.x, p.z, look_); vTint.a = 0.95; vTint.rgb = mix(vec3(0.55, 0.98, 0.86), vec3(1.0, 0.55, 0.22), look_) * 1.5;`
          : `float t = poked < 40.0 ? poked : 12.0;
             // Slowly at first, so that everybody sees the single hits.
             float landed = pow(t / 9.0, 2.6) * 1.0;
             float new_ = exp(-(landed - order) * 160.0) * step(order, landed);
             float x = p.x; vTint.a = step(order, landed); vTint.rgb *= 1.5 + 4.0 * new_; grow = 1.0 + 3.5 * new_;`}
        return vec3(0.645, p.y * 0.62, x * 0.86);
      }`,
  });

/** What flies there: a wave of chance, which goes through both openings. */
const wave = (watched: boolean) =>
  sheet({
    size: 1, colours: ['#013440', '#0a5c66', '#94d2bd'], high: 0.045, lines: 0, round: false, glow: 0.35, sheer: true,
    rise: /* glsl */ `
      float rise(vec2 p) {
        // The plate stands at -0.35. Before it a plain wave, behind it two round ones.
        float x = p.x + 0.35;
        if (p.x > 0.62) return -0.02;
        if (x < 0.0) return 0.026 * sin(x * 38.0 - time * 7.0) * smoothstep(0.75, 0.3, abs(p.y));
        float a = length(vec2(x, p.y - 0.17)), b = length(vec2(x, p.y + 0.17));
        float one = sin(a * 38.0 - time * 7.0) / (0.6 + a * 2.0), two = sin(b * 38.0 - time * 7.0) / (0.6 + b * 2.0);
        ${watched ? 'float apart = poked < 40.0 ? smoothstep(0.2, 2.0, poked) : 0.0; float both = one + two; float single = p.y > 0.0 ? one * smoothstep(0.5, 0.1, abs(p.y - 0.17 - x * 0.12)) : two * smoothstep(0.5, 0.1, abs(p.y + 0.17 + x * 0.12)); return 0.026 * mix(both, single, apart);' : 'return 0.026 * (one + two);'}
      }`,
  });

/** A lump of sodium. As it flies, it is in two places; where it lands, it is a lump again. */
const FLIGHT = /* glsl */ `
  float at_() { return clamp(poked < 7.0 ? poked / 5.0 : fract(time * 0.12), 0.0, 1.0); }
`;
const LUMP = specks({
  count: 1500, solid: true, shine: 1,
  make: (random, i) => ({ at: inBall(random, 0.33), colour: ['#d8c08a', '#e9d8a6', '#b9c4bd'][i % 3] ?? '#fff', size: 0.062 }),
  move: /* glsl */ `
    ${FLIGHT}
    vec3 move(vec3 p) {
      float s = at_(), apart = smoothstep(0.1, 0.24, s) * smoothstep(0.9, 0.76, s);
      // Packed like balls in a sack: the outer ones form a skin.
      float r = length(p); vec3 q = normalize(p) * floor(r * 7.0 + 0.6) / 7.0 * 0.28;
      q += 0.004 * vec3(sin(time * 8.0 + seed * 60.0), cos(time * 9.0 + seed * 80.0), sin(time * 7.0 + seed * 40.0));
      vShade = mix(0.35, 1.0, smoothstep(0.17, 0.28, length(q)));
      q += normalize(p) * apart * seed * 0.12;
      grow = 1.0 - apart; vTint.a = 1.0 - apart;
      return q + vec3(mix(-0.8, 0.8, s), 0.0, 0.0);
    }`,
});
const TWO_WAYS = volume({
  steps: 48,
  look: /* glsl */ `
    ${FLIGHT}
    vec4 look(vec3 p) {
      float s = at_(), apart = smoothstep(0.08, 0.24, s) * smoothstep(0.92, 0.76, s);
      float x = mix(-0.8, 0.8, s), off = 0.4 * sin(s * 3.14159);
      vec3 a = (p - vec3(x, off, 0.0)) / vec3(0.2, 0.24, 0.24), b = (p - vec3(x, -off, 0.0)) / vec3(0.2, 0.24, 0.24);
      float one = exp(-dot(a, a) * 1.6), two = exp(-dot(b, b) * 1.6);
      // Where the two parts meet they make stripes, as every wave does.
      float stripes = 1.0 + 0.9 * cos(p.y * 60.0) * smoothstep(0.03, 0.25, min(one, two) * 6.0);
      vec4 n = fine(p * 0.8 + vec3(-time * 0.03, 0.0, 0.0));
      float ripple = 0.5 + 0.5 * sin(p.x * 70.0 - time * 9.0);
      float here = (one + two) * stripes * ripple * (0.35 + 1.1 * n.r * n.g * 2.0) * apart;
      // The two ways, faintly.
      float way = exp(-pow((abs(p.y) - 0.4 * sin(clamp((p.x + 0.8) / 1.6, 0.0, 1.0) * 3.14159)) * 26.0, 2.0) - p.z * p.z * 700.0) * step(abs(p.x), 0.8) * 0.45;
      vec3 tone = mix(vec3(0.05, 0.55, 0.55), vec3(1.0, 0.82, 0.5), clamp(here * 0.8, 0.0, 1.0));
      return vec4(tone * here * 5.0 + vec3(0.3, 0.7, 0.64) * way * 2.0, here * 1.2);
    }`,
});

const scenes: Scenes = {
  waves: {
    Thing: together(Pier, sheet({
      size: 1.15, colours: ['#012a35', '#063c47', '#94d2bd'], high: 0.075, lines: 0, glow: 0.16,
      rise: /* glsl */ `
        float rise(vec2 p) {
          p *= 1.15;
          float half_ = mix(0.05, 0.36, dial);
          if (p.x < -0.72) return 0.028 * sin(p.x * 30.0 - time * 5.0) + 0.004 * sin(p.y * 40.0 + p.x * 12.0 + time * 2.0);
          float a = length(p - vec2(-0.72, half_)), b = length(p - vec2(-0.72, -half_));
          return 0.052 * (sin(a * 30.0 - time * 5.0) / (0.7 + a) + sin(b * 30.0 - time * 5.0) / (0.7 + b)) + 0.003 * sin(p.y * 47.0 + p.x * 31.0 + time * 2.0);
        }`,
    })),
    radius: 1, room: 0.98, middle: [0, -0.21], from: [-0.34, 0.62, 0.72],
  },
  single: { Thing: together(wave(false), Bench(false), dots(false)), radius: 1, room: 1.21, middle: [0.03, -0.12], from: [-0.8, 0.46, 0.84] },
  peek: { Thing: together(wave(true), Bench(true), dots(true)), radius: 1, room: 1.21, middle: [0.03, -0.12], from: [-0.8, 0.46, 0.84] },
  large: { Thing: together(LUMP, TWO_WAYS), radius: 1, room: 0.84 },
};

export default scenes;
