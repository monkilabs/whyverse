import { bell, card, pick, sheet, specks, threads, together } from '@stage/things';
import type { Vec3 } from '@stage';

/** Three towns in a row, with a fibre between them. The outer two are too far apart for a photon. */
const FAR = 0.80;
const GROUND = -0.40;

/**
 * Two linked pairs, one half of each at the outer towns and the other two in the middle. A press lets the middle two meet.
 * Their links let go of them and become a single one, from one end to the other.
 */
const JOIN = /* glsl */ `
  float back() { return smoothstep(9.0, 8.2, poked); }
  float meet() { return poked < 9.0 ? smoothstep(0.1, 0.75, poked) * back() : 0.0; }
  float joined() { return poked < 9.0 ? smoothstep(0.75, 1.5, poked) * back() : 0.0; }
  float inner() { return mix(0.19, 0.055, meet()); }
  /* Ball 0 and 3 are the ends, 1 and 2 the middle. */
  vec3 ballAt(float n) { return vec3(n < 0.5 ? -${FAR.toFixed(2)} : n < 1.5 ? -inner() : n < 2.5 ? inner() : ${FAR.toFixed(2)}, 0.02 * sin(time * 1.1 + n * 1.7), 0.0); }
`;

const rise = /* glsl */ `
  float hills(vec2 p) { return 0.10 * sin(p.x * 4.1 + 1.0) * cos(p.y * 5.3) + 0.05 * sin(p.x * 9.0 + p.y * 7.0) + 0.03 * sin(p.y * 17.0 - p.x * 5.0); }
`;
const high = (x: number, z: number) => 0.1 * Math.sin(x * 4.1 + 1) * Math.cos(z * 5.3) + 0.05 * Math.sin(x * 9 + z * 7) + 0.03 * Math.sin(z * 17 - x * 5);
const LAND = sheet({ size: 1.12, at: [0, GROUND, 0], lines: 0, colours: ['#03161a', '#06242a', '#0b363c'], high: 0.14, rise: `${rise} float rise(vec2 p) { return hills(p) * 0.5 * smoothstep(0.02, 0.45, abs(p.y)); }` });

/** The lights of the towns, and of the villages between them. */
const LIGHTS = specks({
  count: 1500,
  make: (random, i) => {
    const town = i % 4;
    const [x, z] = town < 3
      ? [(town - 1) * FAR + bell(random) * 0.085, bell(random) * 0.075]
      : [(random() * 2 - 1) * 1.02, (random() * 2 - 1) * 0.8];
    const [u, w] = [x / 1.12, z / 1.12];
    const calm = Math.min(1, Math.max(0, (Math.abs(w) - 0.02) / 0.43));
    const here: Vec3 = [x, GROUND + 0.012 + high(u, w) * 0.5 * calm * calm * (3 - 2 * calm), z];
    return { at: Math.hypot(x, z) < 1.08 ? here : [0, GROUND, 0], colour: pick(random, ['#ffd08a', '#ffb45e', '#fff1d6', '#94d2bd']), size: town < 3 ? 0.011 + random() ** 4 * 0.022 : 0.009, strength: town < 3 ? 1.5 : 0.7 };
  },
  move: 'vec3 move(vec3 p) { vTint.a *= 0.75 + 0.25 * sin(time * (0.6 + seed) + seed * 40.0); return p; }',
});

/** The fibre on the ground. Photons run from the ends to the middle. */
const FIBRE = threads({
  count: 6, points: 200, width: 0.006, strength: 1.3, colour: '#4fb9b0',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float x = s * 2.0 - 1.0, run = fract((1.0 - abs(x)) * 1.0 - time * 0.16 + floor(id / 2.0) * 0.33);
      vTint.a = id < 1.0 ? 0.5 : 0.95 * pow(1.0 - abs(run * 2.0 - 1.0), 22.0);
      if (id >= 1.0) { vTint.rgb = vec3(0.85, 1.0, 0.95); wide = 1.7; }
      return vec3(x * ${FAR.toFixed(2)}, ${(GROUND + 0.02).toFixed(2)}, 0.03 * sin(x * 7.0));
    }`,
});
/** From each town up to its ball. */
const MASTS = threads({
  count: 4 * 5, points: 20, width: 0.0034, strength: 1, colour: '#94d2bd', helpers: JOIN,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      vec3 top = ballAt(mod(id, 4.0)); float a = floor(id / 4.0) * 1.2566;
      vTint.a = 0.32 * smoothstep(1.0, 0.7, s);
      float foot = top.x < 0.0 ? (top.x < -0.5 ? -${FAR.toFixed(2)} : -0.05) : (top.x > 0.5 ? ${FAR.toFixed(2)} : 0.05);
      return mix(vec3(foot, ${GROUND.toFixed(2)}, 0.0) + vec3(cos(a), 0.0, sin(a)) * 0.05, top, s);
    }`,
});

/** The halves of the pairs: undecided whirls, as in the first stop. The middle two go out when they have met. */
const BALLS = specks({
  count: 4,
  make: (_, i) => ({ at: [i, 0, 0], colour: i === 0 || i === 3 ? '#e6fff6' : '#e6fff6', size: 0.27 }),
  move: `${JOIN} vec3 move(vec3 p) { bool mid = p.x > 0.5 && p.x < 2.5; if (mid) { vTint.rgb *= 1.0 - 0.93 * joined(); grow = 1.0 - 0.25 * joined(); } else grow = 1.0 + 0.12 * joined(); return ballAt(p.x); }`,
  paint: /* glsl */ `
    vec4 paint(vec2 p, float seed, vec3 colour) {
      float r = length(p); if (r > 1.0) return vec4(0.0);
      vec3 n = vec3(p, sqrt(1.0 - r * r));
      float a = 2.4 * (1.0 - r) + time * 0.5; n.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * n.xz;
      float strand = smoothstep(0.35, 0.72, fbm(n * 2.3 + seed * 30.0)), rim = pow(r, 6.0) * smoothstep(1.0, 0.95, r);
      vec3 grey = mix(vec3(0.05, 0.13, 0.13), vec3(0.72, 0.95, 0.86), strand) * (0.3 + 1.5 * strand) + vec3(0.3, 0.6, 0.55) * rim * 0.6;
      return vec4(grey * colour * smoothstep(1.0, 0.92, r), 1.0);
    }`,
});

/** The links. Each thread of the left one has its twin in the right one, so that the two can become one. */
const LINKS = threads({
  count: 2 * 38, points: 130, width: 0.0044, strength: 1.8, helpers: JOIN,
  colour: (_, id) => (Math.floor(id / 2) % 3 === 0 ? '#ee9b52' : Math.floor(id / 2) % 3 === 1 ? '#94d2bd' : '#4fb9b0'),
  path: /* glsl */ `
    float chance(float n) { return fract(sin(n * 91.7) * 4375.5); }
    vec3 path(float s, float id) {
      float right = mod(id, 2.0), n = floor(id / 2.0), one = joined();
      // g runs along both links, from the left end to the right one.
      float g = right * 0.5 + s * 0.5, x = g * 2.0 - 1.0;
      vec3 a = right < 0.5 ? ballAt(0.0) : ballAt(2.0), b = right < 0.5 ? ballAt(1.0) : ballAt(3.0);
      vec3 apart = mix(a, b, s), whole = vec3(x * ${FAR.toFixed(2)}, 0.46 * (1.0 - x * x), 0.0);
      float roomApart = 4.0 * s * (1.0 - s), roomWhole = 1.0 - x * x;
      float room = mix(roomApart, roomWhole, one);
      float turn = g * 13.0 + chance(n) * 6.2832 - time * (0.5 + chance(n + 0.4) * 0.7);
      float wide_ = room * (0.03 + 0.085 * chance(n + 0.7)) + 0.03 * (1.0 - room);
      float run = fract(g * 2.2 - time * 0.22 * (mod(n, 2.0) * 2.0 - 1.0) + chance(n + 0.2));
      vTint.a = (0.18 + 0.95 * pow(1.0 - abs(run * 2.0 - 1.0), 6.0)) * mix(smoothstep(0.0, 0.10, roomApart), smoothstep(0.0, 0.06, roomWhole), one) * (1.0 + 0.4 * one);
      return mix(apart, whole, one) + vec3(0.0, cos(turn), sin(turn)) * wide_;
    }`,
});
/** The middle two are compared: a flash, and that is all anybody gets to see of them. */
const FLASH = card({
  size: 0.55, front: true,
  paint: 'vec4 paint(vec2 p) { float t = poked < 9.0 ? poked - 0.72 : -1.0; if (t < 0.0) return vec4(0.0); float r = length(p), ring = exp(-pow((r - t * 0.8) * 14.0, 2.0)) * exp(-t * 2.6); return vec4((vec3(1.0, 0.94, 0.82) * (exp(-r * r * 60.0) * 2.4 + exp(-r * 6.0) * 0.8) * exp(-t * 2.2) + vec3(0.6, 0.95, 0.85) * ring) * smoothstep(1.0, 0.6, r), 1.0); }',
});

export const net = together(LAND, LIGHTS, FIBRE, MASTS, LINKS, BALLS, FLASH);
