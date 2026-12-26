import type { Backdrop, Scenes, Vec3 } from '@stage';
import { bell, card, inBall, pick, specks, threads, together, volume } from '@stage/things';
import { Bottle, Chamber } from './scene/Bottle';
import { toponium } from './scene/toponium';

export const backdrop: Backdrop = 'motes';

/** Matter is blue in this chapter and antimatter red, all the way through. */
const [MATTER, ANTI] = ['#4aa3ff', '#ff5d4a'];
const PAINT = `vec3 skin(vec3 n, float seed, vec3 colour) { float rough = fbm(n * 4.0 + seed * 40.0); return colour * (0.62 + 0.7 * rough); }`;

/** A pair that springs from one point and winds up, each to its own side. Drops of mist show where it was. */
const SPIRAL = /* glsl */ `
  float since() { return poked < 6.0 ? poked * 0.62 : 9.0; }
  vec3 spiral(float s, float side, vec4 l) {
    // It loses speed on its way, so its circles get smaller and smaller.
    float turn = s * 22.0, r = 0.40 * exp(-s * 1.7);
    vec2 middle = vec2(side * 0.40, 0.0);
    vec2 at = middle + vec2(-side * cos(turn), sin(turn)) * r;
    return vec3(at.x, at.y + s * 0.16 - 0.34, (l.z - 0.5) * 0.02);
  }
`;
const DROPS = specks({
  count: 5200,
  make: (random, i) => ({ at: [random() ** 1.1, i % 2 ? 1 : -1, random()] as Vec3, colour: i % 2 ? '#ff9484' : '#9fd0ff', size: 0.0075 + random() ** 5 * 0.014, strength: 1.2 }),
  move: `${SPIRAL} vec3 move(vec3 p) {
    vTint.a *= smoothstep(p.x - 0.01, p.x + 0.03, since()) * (0.5 + 0.5 * seed);
    vec3 at = spiral(p.x, p.y, vec4(0.4, 0.5, p.z, 0.5));
    float a = seed * 40.0, r = 0.010 * fract(seed * 91.7);
    return at + vec3(cos(a) * r, sin(a) * r - 0.006 * fract(time * 0.05 + seed), 0.0);
  }`,
});
/** What else flies through such a chamber: fast things in straight lines, slow ones in curls. */
const PASSERS = threads({
  count: 26, points: 60, width: 0.0035, strength: 0.8, colour: '#8fb9bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float turn = luck.x * 6.2832, off = (luck.y - 0.5) * 1.5, bend = (luck.z - 0.5) * 0.5;
      vec2 way = vec2(cos(turn), sin(turn)), side = vec2(-way.y, way.x);
      float x = (s - 0.5) * 2.0 * sqrt(max(0.0, 0.92 - off * off));
      vec2 at = side * (off + bend * x * x * 0.4) + way * x;
      vTint.a = 0.16 + 0.22 * luck.w; vTint.a *= smoothstep(0.97, 0.9, length(at)) * (0.5 + 0.5 * noise(vec3(at * 60.0, id)));
      return vec3(at, -0.04);
    }`,
});
const SOURCE = card({
  size: 0.3, at: [0, -0.34, 0.01], front: true,
  paint: 'vec4 paint(vec2 p) { float r = length(p), t = poked < 6.0 ? exp(-poked * 1.6) * 2.5 + 0.25 : 0.25; return vec4(vec3(0.8, 0.95, 1.0) * (exp(-r * r * 90.0) + exp(-r * 6.0) * 0.4) * t * smoothstep(1.0, 0.7, r), 1.0); }',
});

/** Two that circle each other, until somebody lets them meet. Then there are only two flashes of light. */
const MEET = /* glsl */ `
  float gone() { return poked < 6.0 ? smoothstep(1.05, 1.15, poked) * smoothstep(6.0, 5.2, poked) : 0.0; }
  float apart() { return poked < 6.0 ? 0.52 * (poked < 3.0 ? sqrt(max(0.0, 1.0 - pow(poked / 1.1, 2.0))) : 1.0) : 0.52; }
  float round_() { return time * 0.5 + (poked < 3.0 ? pow(min(poked, 1.1) / 1.1, 2.5) * 7.0 : 0.0); }
`;
const TWINS = specks({
  count: 2, solid: true, shine: 0.9, skin: PAINT,
  make: (_, i) => ({ at: [i ? 1 : -1, 0, 0], colour: i ? ANTI : MATTER, size: 0.5 }),
  move: `${MEET} vec3 move(vec3 p) { grow = 1.0 - gone(); vTint.a *= 1.0 - gone(); float a = round_(); return vec3(cos(a), 0.10 * sin(a * 0.7), sin(a)) * p.x * apart(); }`,
});
const HALOS = specks({
  count: 2, make: (_, i) => ({ at: [i ? 1 : -1, 0, 0], colour: i ? ANTI : MATTER, size: 1.15, strength: 0.42 }),
  move: `${MEET} vec3 move(vec3 p) { vTint.a *= 1.0 - gone(); float a = round_(); return vec3(cos(a), 0.10 * sin(a * 0.7), sin(a)) * p.x * apart(); }`,
});
/** Light as a train of waves, one to the left and one to the right. */
const FLASHES = threads({
  count: 34, points: 220, width: 0.006, strength: 2.2, helpers: MEET,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float side = mod(id, 2.0) * 2.0 - 1.0, t = poked < 6.0 ? poked - 1.1 : -1.0;
      float middle = t * 0.62, x = (s - 0.5) * 0.95, bell_ = exp(-x * x * 16.0);
      float lane = (floor(id / 2.0) - 8.0) / 8.0, turn = lane * 0.5;
      float up = sin((x + middle) * 34.0 - t * 5.0) * 0.17 * bell_;
      vTint = vec4(mix(vec3(0.65, 0.85, 1.0), vec3(1.0), bell_), step(0.0, t) * bell_ * (1.0 - 0.75 * abs(lane)) * 0.8 * smoothstep(3.2, 1.6, t));
      return vec3(side * max(middle + x, 0.0), up * cos(turn), up * sin(turn) + lane * 0.02);
    }`,
});
const BANG = card({
  size: 0.9, front: true,
  paint: /* glsl */ `
    vec4 paint(vec2 p) {
      float t = poked < 6.0 ? poked - 1.05 : -1.0; if (t < 0.0) return vec4(0.0);
      float r = length(p), a = atan(p.y, p.x), rays = pow(noise(vec3(cos(a) * 6.0, sin(a) * 6.0, 1.0)), 3.0);
      float ring = exp(-pow((r - t * 0.7) * 16.0, 2.0)) * exp(-t * 2.4);
      return vec4(vec3(1.0, 0.97, 0.92) * (exp(-r * r * 60.0) * 3.0 + exp(-r * 5.5) * (0.5 + 4.0 * rays)) * exp(-t * 2.2) * smoothstep(1.0, 0.6, r) + vec3(0.6, 0.85, 1.0) * ring, 1.0);
    }`,
});

/** A crowd in pairs. Each pair goes at its own moment, and one stays without a partner. */
const PAIRS = 420;
const CROWD_RULE = /* glsl */ `
  float when(float n) { return 0.35 + fract(sin(n * 12.9898) * 43758.5) * 3.1; }
  float left_(float n) { float t = poked < 10.0 ? poked - when(n) : -1.0; return n < 0.5 ? 1.0 : 1.0 - smoothstep(0.0, 0.10, t) * smoothstep(10.0, 9.2, poked); }
`;
const CROWD_AT: Vec3[] = (() => {
  let seed = 5; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: PAIRS }, (_, i): Vec3 => { if (!i) return [0, 0, 0]; const [x, y, z] = inBall(random, 0.42); return [x * 0.98, y * 0.88, z * 0.98]; });
})();
const CROWD = specks({
  count: PAIRS * 2 - 1, solid: true, shine: 0.7, noise: true,
  make: (_, i) => {
    const pair = Math.floor((i + 1) / 2), anti = i > 0 && i % 2 === 0;
    const at = CROWD_AT[pair] ?? [0, 0, 0];
    return { at: [at[0] + (anti ? 0.036 : 0), at[1] + (anti ? 0.012 : 0), at[2] + (pair + 0.5) * 100], colour: i ? (anti ? ANTI : MATTER) : '#8fd0ff', size: i ? 0.068 : 0.085 };
  },
  move: `${CROWD_RULE} vec3 move(vec3 q) {
    float n = floor((q.z + 5.0) / 100.0); vec3 p = vec3(q.xy, q.z - (n + 0.5) * 100.0);
    float here = left_(n); grow = here; vTint.a *= here;
    float only = n < 0.5 && poked < 10.0 ? smoothstep(3.0, 4.5, poked) * smoothstep(10.0, 9.0, poked) : 0.0;
    grow *= 1.0 + only * 2.2; vShade = 0.55 + 0.6 * smoothstep(0.0, 1.0, length(p)) + only * 0.5;
    vec3 drift = vec3(noise(vec3(n, time * 0.5, 0.0)), noise(vec3(n, 7.0, time * 0.5)), noise(vec3(3.0, n, time * 0.5))) - 0.5;
    return p + drift * 0.07 * (1.0 - only);
  }`,
});
const SPARKS = specks({
  count: PAIRS, noise: true,
  make: (_, i) => ({ at: [(CROWD_AT[i]?.[0] ?? 0) + 0.018, CROWD_AT[i]?.[1] ?? 0, (CROWD_AT[i]?.[2] ?? 0) + (i + 0.5) * 100], colour: '#e9f6ff', size: 0.26, strength: 1.6 }),
  move: `${CROWD_RULE} vec3 move(vec3 q) {
    float n = floor((q.z + 5.0) / 100.0); vec3 p = vec3(q.xy, q.z - (n + 0.5) * 100.0);
    float t = poked < 10.0 ? poked - when(n) : -1.0; vTint.a *= n < 0.5 ? 0.0 : step(0.0, t) * exp(-max(t, 0.0) * 5.5); grow = 0.6 + max(t, 0.0) * 2.0;
    return p;
  }`,
});

/** Antiatoms that hover, until the magnets are off. Then they fall, and each ends in a flash at the wall. */
const FALL = /* glsl */ `
  float fallen(float luck_) { return poked < 7.0 ? max(0.0, poked - 0.25 - luck_ * 1.1) : 0.0; }
  const float FLOOR = -0.60;
`;
const HOVER = specks({
  count: 1500, noise: true,
  make: (random) => ({ at: [bell(random) * 0.055, bell(random) * 0.16 + 0.12, bell(random) * 0.055], colour: pick(random, ['#ff7a66', '#ff5d4a', '#ffb3a4']), size: 0.016 + random() ** 5 * 0.03, strength: 0.75 }),
  move: `${FALL} vec3 move(vec3 p) {
    float t = fallen(seed), back = poked < 7.0 ? smoothstep(6.0, 6.9, poked) : 1.0;
    vec3 jig = (vec3(noise(p * 40.0 + time * 0.8), noise(p * 40.0 + 9.0 + time * 0.8), noise(p * 40.0 + 23.0 - time * 0.8)) - 0.5) * 0.12;
    vec3 at = p + jig * (1.0 + t * 1.2) + vec3(p.x, 0.0, p.z) * t * 1.1; at.y -= 0.42 * t * t;
    float below = step(at.y, FLOOR);
    vTint.a *= mix(1.0 - below, 1.0, poked < 7.0 ? back * step(6.0, poked) : 1.0);
    if (poked < 7.0 && poked > 6.0) at = p + jig;
    return at;
  }`,
});
const ENDS = specks({
  count: 420,
  make: (random) => ({ at: [bell(random) * 0.10, random(), bell(random) * 0.10], colour: '#eaf4ff', size: 0.20, strength: 1.3 }),
  move: 'vec3 move(vec3 p) { float t = poked < 7.0 ? poked - (1.25 + p.y * 1.5) : -1.0; vTint.a *= step(0.0, t) * exp(-max(t, 0.0) * 6.0); return vec3(p.x, -0.60, p.z); }',
});

/** The cloud of an electron around its nucleus. It grows as the electron gets lighter; without mass there is none. */
const CLOUD = volume({
  radius: 1.25, steps: 52,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float held = smoothstep(0.02, 0.22, dial), a = 0.115 / max(dial, 0.13);
      float r = length(p), n = soft(p * 1.3 + vec3(time * 0.01, 0.0, -time * 0.012)).x, m = fine(p * 2.6 - time * 0.01).y;
      float body = exp(-2.0 * r / a * 0.62) * smoothstep(1.0, 0.75, r);
      float thick = body * (0.5 + 1.3 * smoothstep(0.35, 0.7, n) * (0.6 + 0.8 * m)) * held * (0.9 + 12.0 * dial * dial);
      return vec4(mix(vec3(0.10, 0.45, 0.95), vec3(0.55, 0.88, 1.0), clamp(body * 1.3, 0.0, 1.0)) * thick, thick * 0.35);
    }`,
});
/** The field: everywhere the same, so it is drawn as an even weave that fades with the dial. */
const WEAVE = threads({
  count: 126, points: 60, width: 0.0032, strength: 0.9, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float axis = mod(id, 3.0), n = floor(id / 3.0), i = mod(n, 7.0) - 3.0, j = floor(n / 7.0) - 2.5;
      vec3 p = vec3((s - 0.5) * 2.5, i * 0.34, j * 0.40);
      if (axis > 0.5) p = axis > 1.5 ? p.yzx : p.zxy;
      p += 0.018 * sin(p.yzx * 9.0 + time * 0.9);
      vTint.a = 0.30 * dial * smoothstep(1.24, 0.55, length(p));
      return p;
    }`,
});
const NUCLEUS = specks({
  count: 3, make: (_, i) => ({ at: [0, 0, 0], colour: ['#ffffff', '#ffd9b0', '#ff9a6a'][i] ?? '#fff', size: [0.035, 0.09, 0.3][i] ?? 0.1, strength: [5, 1.2, 0.35][i] ?? 1 }),
});
/** Without mass, electrons go straight off, as fast as light. */
const AWAY = threads({
  count: 110, points: 5, width: 0.006, strength: 1.8, colour: (random) => pick(random, [MATTER, '#a9d6ff']),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float up = luck.x * 2.0 - 1.0, turn = luck.y * 6.2832, off = 1.0 - smoothstep(0.02, 0.24, dial);
      vec3 way = vec3(cos(turn) * sqrt(1.0 - up * up), up, sin(turn) * sqrt(1.0 - up * up));
      float r = fract(luck.z + time * 0.42) * 1.35 + s * 0.22;
      vTint.a = off * s * s * smoothstep(1.4, 0.9, r) * smoothstep(0.05, 0.2, r);
      return way * r;
    }`,
});

const scenes: Scenes = {
  twin: { Thing: together(Chamber, PASSERS, DROPS, SOURCE), radius: 1, room: 0.98, from: [-0.3, 0.12, 1] },
  meet: { Thing: together(HALOS, TWINS, FLASHES, BANG), radius: 1, room: 0.78, from: [0, 0.34, 1] },
  toponium: { Thing: toponium(MATTER, ANTI), radius: 1, room: 0.74, from: [0.15, 0.5, 1] },
  left: { Thing: together(CROWD, SPARKS), radius: 1, room: 0.94 },
  trap: { Thing: together(Bottle, HOVER, ENDS), radius: 1, room: 0.88, from: [0.35, 0.3, 1] },
  higgs: { Thing: together(WEAVE, CLOUD, NUCLEUS, AWAY), radius: 1, room: 1, from: [0.4, 0.3, 1] },
};

export default scenes;
