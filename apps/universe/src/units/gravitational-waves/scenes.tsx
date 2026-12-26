import type { Scenes } from '@stage';
import { sheet, specks, threads, together } from '@stage/things';
import { clocks } from './scene/clocks';
import { Ligo } from './scene/Ligo';
import { Lisa } from './scene/Lisa';

/** Two dark balls that circle each other: the dial brings them closer, and they get faster. */
const PATH = /* glsl */ `
  float far_() { return mix(0.42, 0.1, dial); }
  // The angle adds up its speed over time. The speed depends on the dial alone, so this is close enough.
  float turned() { return time * mix(0.55, 5.2, dial * dial); }
`;
/** Darker than the sky, with a thin ring of light that has been all the way around. */
const DARK = 'vec3 skin(vec3 n, float seed, vec3 colour) { float rim = 1.0 - n.z; return colour * (pow(rim, 5.0) * 1.2 + smoothstep(0.70, 0.86, rim) * 2.4); }';
const HOLES = specks({
  count: 2, solid: true, shine: 0, skin: DARK,
  make: (_, i) => ({ at: [i, 0, 0], colour: i ? '#ffb46a' : '#9fe0d2', size: 0.19 }),
  move: `${PATH} vec3 move(vec3 p) { float a = turned() + p.x * 3.14159; return vec3(cos(a) * far_(), 0.03, sin(a) * far_()); }`,
});
/** The way they have just come, and hot gas that whirls around each. */
const TRAILS = threads({
  count: 2 * 44, points: 90, width: 0.0042, strength: 1.9, colour: '#ffffff',
  helpers: PATH,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float which = mod(id, 2.0), k = floor(id / 2.0), a = turned() + which * 3.14159;
      vTint.rgb = which > 0.5 ? vec3(1.0, 0.60, 0.26) : vec3(0.50, 0.90, 0.82);
      vec3 here = vec3(cos(a) * far_(), 0.03, sin(a) * far_());
      if (k < 20.0) {
        float back = (1.0 - s) * (1.0 + 0.9 * dial), b = a - back, wide_ = (luck.x - 0.5) * 0.09 * (0.4 + (1.0 - s));
        vTint.a = s * s * 0.4 * (0.3 + luck.y);
        return vec3(cos(b) * (far_() + wide_), 0.03 + (luck.z - 0.5) * 0.03, sin(b) * (far_() + wide_));
      }
      float r = 0.115 + 0.075 * luck.x, c = luck.y * 6.2832 + time * (0.35 / r) + s * 2.2;
      vTint.a = s * (1.0 - luck.x * 0.6) * 0.75;
      return here + vec3(cos(c) * r, sin(c) * r * 0.16, sin(c) * r * 0.94);
    }`,
});

/** One dot for each crash that was heard, on a spiral. The dial goes through the years. */
const HEARD = specks({
  count: 390, solid: true, spin: 0.3, shine: 0,
  // Each is what came out of a crash: one more black hole, with its ring of light.
  skin: 'vec3 skin(vec3 n, float seed, vec3 colour) { float rim = 1.0 - n.z; return colour * (0.02 + smoothstep(0.42, 0.72, rim) * (6.0 - 3.0 * n.y)); }',
  make: (random, i) => {
    const out = 0.09 + 0.91 * Math.sqrt(i / 390);
    const a = i * 2.39996;
    return { at: [Math.cos(a) * out, (random() - 0.5) * 0.14, Math.sin(a) * out], colour: ['#ffcf8a', '#ff8f4a', '#8fe0d0', '#4fb0b4', '#e9d8a6'][Math.floor(random() * 5)] ?? '#fff', size: 0.045 + random() ** 2 * 0.075, strength: 1 };
  },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      // 1 in 2015, 90 up to 2020, 390 in 2026.
      float place = (pow((length(p.xz) - 0.09) / 0.91, 2.0)) * 390.0;
      float known = dial < 0.5 ? mix(1.0, 90.0, pow(dial * 2.0, 2.0)) : mix(90.0, 391.0, pow(dial * 2.0 - 1.0, 1.4));
      float on = smoothstep(place - 4.0, place + 1.0, known);
      grow = on * (1.0 + 0.5 * exp(-pow((known - place) * 0.05, 2.0)) * step(0.02, dial));
      vTint.a = on;
      p.y += 0.03 * sin(time * 2.0 - length(p.xz) * 9.0);
      return p;
    }`,
});

/** A ring for each of the three listening runs, and one that shows how far we are. */
const YEARS = threads({
  count: 4, points: 260, width: 0.0035, strength: 1.3, spin: 0.3, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float known = dial < 0.5 ? mix(1.0, 90.0, pow(dial * 2.0, 2.0)) : mix(90.0, 391.0, pow(dial * 2.0 - 1.0, 1.4));
      float r = id < 1.0 ? 0.20 : id < 2.0 ? 0.52 : id < 3.0 ? 1.02 : 0.09 + 0.93 * sqrt(known / 390.0), a = s * 6.2832;
      vTint.a = id < 3.0 ? 0.3 : 0.9; if (id > 2.5) vTint.rgb = vec3(1.0, 0.62, 0.24);
      return vec3(cos(a) * r, -0.09, sin(a) * r);
    }`,
});

const scenes: Scenes = {
  ripple: {
    Thing: together(
      sheet({
        size: 1.15, colours: ['#012a35', '#063c47', '#94d2bd'], high: 0.09, lines: 46, glow: 0.12,
        rise: /* glsl */ `
          float drop(vec2 p, vec2 at, float t, float strong) {
            float r = length(p - at);
            float front = t * 0.55;
            return t < 0.0 || t > 14.0 ? 0.0 : strong * sin((r - front) * 30.0) * exp(-pow((r - front) * 5.0, 2.0)) * exp(-t * 0.28) / (0.6 + r * 1.4);
          }
          float rise(vec2 p) {
            float calm = 0.0;
            for (int i = 0; i < 3; i++) {
              float k = float(i), t = mod(time + k * 2.3, 7.0);
              vec2 at = vec2(sin(k * 9.1 + floor((time + k * 2.3) / 7.0) * 3.7), cos(k * 5.3 + floor((time + k * 2.3) / 7.0) * 2.9)) * 0.45;
              calm += drop(p, at, t, 0.045);
            }
            return calm + drop(p, vec2(0.0), poked - 0.25, 0.3) - 0.22 * exp(-dot(p, p) * 60.0) * exp(-pow((poked - 0.25) * 2.2, 2.0));
          }`,
      }),
      specks({
        count: 1, solid: true, shine: 1, make: () => ({ at: [0, 0, 0], colour: '#c2570c', size: 0.17 }),
        move: 'vec3 move(vec3 p) { grow = poked < 1.2 ? smoothstep(1.2, 0.6, poked) : 0.0; return vec3(0.0, 0.95 - poked * poked * 14.0, 0.0) * step(poked, 0.27) + vec3(0.0, -0.1 - poked * 0.3, 0.0) * step(0.27, poked); }',
      }),
    ),
    radius: 1, room: 0.98, middle: [0, -0.07], from: [0.1, 0.55, 0.85],
  },
  pair: {
    Thing: together(
      sheet({
        size: 1.2, colours: ['#011c24', '#063c47', '#94d2bd'], high: 0.06, lines: 48, glow: 0.12,
        rise: /* glsl */ `
          ${PATH}
          float rise(vec2 p) {
            float r = length(p), a = atan(p.y, p.x), speed = mix(0.55, 5.2, dial * dial);
            // Two arms of a spiral that runs outwards: a wave for every half turn.
            float wave = cos(2.0 * a - 2.0 * turned() + r * (7.0 + 17.0 * dial)) * smoothstep(0.12, 0.45, r) * (0.025 + 0.05 * dial) / (0.5 + r);
            vec2 one = vec2(cos(turned()), sin(turned())) * far_();
            float dent = 0.02 / (0.06 + dot(p - one, p - one) * 9.0) + 0.02 / (0.06 + dot(p + one, p + one) * 9.0);
            return wave - dent * 0.45;
          }`,
      }),
      TRAILS, HOLES,
    ),
    radius: 1, room: 1.04, middle: [0, -0.12], from: [0.1, 0.62, 0.8],
  },
  ligo: { Thing: Ligo, radius: 1, room: 1.17, middle: [0, -0.16], from: [0.35, 0.62, 0.8] },
  catch: {
    Thing: together(YEARS, HEARD),
    radius: 1, room: 0.98, middle: [0, -0.07], from: [0, 0.7, 0.75],
  },
  pulsars: { Thing: clocks, radius: 1, room: 1.1, middle: [0, -0.05], from: [0.1, 0.62, 0.78] },
  lisa: { Thing: Lisa, radius: 1, room: 1.02, middle: [0, 0], from: [0.1, 0.85, 0.75] },
};

export default scenes;
