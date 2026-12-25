import type { Scenes, Vec3 } from '@stage';
import { bell, blackHole, card, galaxy, inBall, pick, specks, threads, together, volume } from '@stage/things';
import { Station } from './scene/Station';

/** A body, as balls and sticks: from, to, thickness. The head comes first. */
const LIMBS: readonly [Vec3, Vec3, number, number][] = [
  [[0, 0.80, 0], [0, 0.84, 0.01], 0.105, 1.5],
  [[0, 0.62, 0], [0, 0.70, 0], 0.05, 0.25],
  [[-0.17, 0.55, 0], [0.17, 0.55, 0], 0.07, 1.0],
  [[0, 0.5, 0.01], [0, 0.12, 0.01], 0.155, 3.2],
  [[-0.07, 0.02, 0], [0.07, 0.02, 0], 0.13, 1.2],
  [[-0.23, 0.52, 0], [-0.33, 0.24, 0.02], 0.052, 0.8], [[-0.33, 0.24, 0.02], [-0.38, -0.04, 0.09], 0.042, 0.7],
  [[0.23, 0.52, 0], [0.33, 0.24, 0.02], 0.052, 0.8], [[0.33, 0.24, 0.02], [0.38, -0.04, 0.09], 0.042, 0.7],
  [[-0.1, -0.02, 0], [-0.13, -0.46, 0.02], 0.082, 1.4], [[-0.13, -0.46, 0.02], [-0.14, -0.9, -0.02], 0.058, 1.2],
  [[0.1, -0.02, 0], [0.13, -0.46, 0.02], 0.082, 1.4], [[0.13, -0.46, 0.02], [0.14, -0.9, -0.02], 0.058, 1.2],
];
const ALL = LIMBS.reduce((sum, limb) => sum + limb[3], 0);

/** Somebody standing there, drawn with points on the skin, so that one can see through. */
const BODY = specks({
  count: 15000,
  make: (random) => {
    let left = random() * ALL;
    const [from, to, thick] = LIMBS.find((limb) => (left -= limb[3]) <= 0) ?? LIMBS[0]!;
    const [dx, dy, dz] = inBall(random, 0);
    const s = random();
    const skin = 0.93 + random() * 0.07;
    return {
      at: [0, 1, 2].map((i) => from[i]! + (to[i]! - from[i]!) * s + [dx, dy, dz][i]! * thick * skin) as Vec3,
      colour: pick(random, ['#4fb9b4', '#94d2bd', '#2e8f98', '#cfeee4']), size: 0.007 + random() ** 6 * 0.012, strength: 0.55,
    };
  },
  move: 'vec3 move(vec3 p) { vTint.a *= 1.0 + 1.6 * exp(-dot(p - vec3(0.04, 0.33, 0.1), p - vec3(0.04, 0.33, 0.1)) * 26.0) * step(1.0, poked) * exp(-(poked - 1.0) * 0.8); return p; }',
});

/** Neutrinos: short straight streaks from one side to the other. None of them bends for the body. */
const RAIN = threads({
  count: 520, points: 6, width: 0.0042, strength: 1.5,
  colour: (random) => pick(random, ['#8fd0ff', '#cfe9ff', '#7fe0d0']),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      vec3 way = normalize(vec3(-0.62, -0.74, -0.18)), a = normalize(cross(way, vec3(0.0, 0.0, 1.0))), b = cross(way, a);
      float r = 1.08 * sqrt(luck.x), turn = luck.y * 6.2832;
      float t = (fract(luck.z + time * (0.10 + 0.10 * luck.w)) - 0.5) * 3.4 + s * 0.17;
      vTint.a = s * s * smoothstep(1.55, 0.9, abs(t)) * (0.35 + 0.65 * luck.w);
      return a * cos(turn) * r + b * sin(turn) * r + way * t;
    }`,
});
/** The one in a very long time that hits. */
const HIT = card({
  size: 0.42, at: [0.04, 0.33, 0.16], front: true,
  paint: /* glsl */ `
    vec4 paint(vec2 p) {
      float t = poked - 1.0; if (t < 0.0 || t > 6.0) return vec4(0.0);
      float r = length(p), a = atan(p.y, p.x);
      float rays = pow(noise(vec3(cos(a) * 5.0, sin(a) * 5.0, 3.0)), 3.0) * exp(-r * 3.4) * 5.0;
      float light = exp(-r * r * 160.0) * 4.0 + rays + exp(-r * 5.0) * 0.7;
      float ring = exp(-pow((r - t * 0.32) * 18.0, 2.0)) * exp(-t * 0.9);
      return vec4(mix(vec3(1.0, 0.95, 0.85), vec3(0.5, 0.85, 1.0), smoothstep(0.0, 0.5, r)) * (light * exp(-t * 0.5) + ring * 0.9) * smoothstep(1.0, 0.7, r), 1.0);
    }`,
});

/** The Sun. The dial opens it, layer by layer, until only the core is left. */
const OPEN_SUN = volume({
  radius: 0.8, steps: 60,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float r = length(p), skin = 0.93;
      if (r > 1.0) return vec4(0.0);
      // A wedge that faces us swings open.
      float side = p.z * 0.86 + p.x * 0.5;
      float cut = mix(1.1, -0.02, smoothstep(0.0, 0.9, dial));
      float gone = smoothstep(cut - 0.015, cut + 0.015, side);
      float grain = soft(p * 1.5 + vec3(0.0, time * 0.004, 0.0)).x, small = fine(p * 3.6).y;
      float body = smoothstep(skin, skin - 0.03, r) * (1.0 - gone);
      float heat = exp(-r * r * 7.0);
      vec3 inside = mix(mix(vec3(0.75, 0.10, 0.0), vec3(1.0, 0.42, 0.05), smoothstep(0.85, 0.5, r)), vec3(1.0, 0.86, 0.5), heat);
      inside *= 0.75 + 0.6 * (grain - 0.4) + 0.45 * (small - 0.5) * smoothstep(0.45, 0.75, r);
      float surface = smoothstep(skin - 0.10, skin, r);
      vec3 colour = mix(inside, vec3(1.0, 0.46, 0.09) * (0.55 + 0.95 * small + 0.5 * grain), surface);
      vec4 sum = vec4(colour * 15.0 * body, 15.0 * body);
      // The core, and a thin glow around everything.
      float core = exp(-pow(r / 0.20, 2.0)) * (1.0 + 0.10 * sin(time * 1.3));
      sum += vec4(vec3(1.0, 0.95, 0.82) * core * 11.0 * gone, core * 2.0 * gone);
      sum.rgb += vec3(1.0, 0.36, 0.06) * exp(-max(r - skin, 0.0) * 34.0) * smoothstep(1.0, 0.96, r) * smoothstep(skin - 0.02, skin, r) * 1.2 * (1.0 - gone * 0.75);
      return sum;
    }`,
});
/** From the core in all directions, straight and without a stop. */
const RAYS = threads({
  count: 420, points: 5, width: 0.0042, strength: 1.7, through: true,
  colour: (random) => pick(random, ['#8fd0ff', '#cfe9ff', '#7fe0d0']),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float up = luck.x * 2.0 - 1.0, turn = luck.y * 6.2832;
      vec3 way = vec3(cos(turn) * sqrt(1.0 - up * up), up, sin(turn) * sqrt(1.0 - up * up));
      float r = 0.08 + fract(luck.z + time * 0.11) * 1.45 + s * 0.12;
      float inside = smoothstep(0.80, 0.70, r);
      vTint.a = s * s * smoothstep(1.5, 1.0, r) * mix(0.75, 0.10 + 0.6 * dial, inside) * smoothstep(0.08, 0.18, r);
      return way * r;
    }`,
});

/** How much of each kind there is, x from 0 to 1 along the way. The three always add up to one. */
const KINDS = /* glsl */ `
  vec3 kinds(float x) {
    float a = pow(sin(x * 7.6), 2.0), b = pow(sin(x * 17.0 + 0.4), 2.0);
    return vec3(1.0 - a * 0.92, a * 0.92 * (0.35 + 0.65 * b), a * 0.92 * 0.65 * (1.0 - b));
  }
  vec3 tint3(vec3 k) { return k.x * vec3(0.20, 0.52, 1.0) + k.y * vec3(0.25, 0.95, 0.72) + k.z * vec3(1.0, 0.26, 0.30); }
`;
/** Three strands wound around the way, each as wide as its kind is strong. */
const STRANDS = threads({
  count: 90, points: 200, width: 0.0085, strength: 1.35, helpers: KINDS,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float kind = mod(id, 3.0), x = s;
      vec3 k = kinds(x); float mine = kind < 0.5 ? k.x : kind < 1.5 ? k.y : k.z;
      vTint.rgb = kind < 0.5 ? vec3(0.20, 0.52, 1.0) : kind < 1.5 ? vec3(0.25, 0.95, 0.72) : vec3(1.0, 0.26, 0.30);
      float here = dial, near_ = exp(-pow((x - here) * 9.0, 2.0));
      float passed = smoothstep(here + 0.02, here - 0.02, x);
      float turn = kind * 2.0944 + x * 19.0 - time * 0.5 + (luck.x - 0.5) * 0.9;
      float out_ = (0.06 + 0.27 * mine) * (0.75 + 0.35 * luck.y);
      vTint.a = (0.06 + 0.75 * mine) * mix(0.16, 0.62, passed) * smoothstep(0.0, 0.03, x) * smoothstep(1.0, 0.97, x) + near_ * mine * 0.5;
      wide = 0.6 + 1.2 * mine;
      return vec3((x - 0.5) * 2.3, cos(turn) * out_, sin(turn) * out_);
    }`,
});
/** The neutrino itself: one small thing, never in pieces. */
const TRAVELLER = specks({
  count: 3, make: (_, i) => ({ at: [0, 0, 0], colour: '#ffffff', size: [0.11, 0.30, 0.8][i] ?? 0.1, strength: [3, 0.9, 0.3][i] ?? 1 }),
  move: `${KINDS} vec3 move(vec3 p) { vec3 c = tint3(kinds(dial)); vTint.rgb = own.x < 0.2 ? mix(c, vec3(1.0), 0.55) : c; return vec3((dial - 0.5) * 2.3, 0.0, 0.0); }`,
});

/** One neutrino after the other flies into the ice. A press sends the next one at once. */
const EVENT = /* glsl */ `
  float since() { return poked < 7.0 ? poked : mod(time + 9.2, 9.0); }
  const vec3 AT = vec3(0.12, -0.02, 0.05);
  const vec3 WAY = vec3(-0.774, 0.516, 0.366);
  /* When the light reaches a place, and how strong it is there. */
  vec2 glimpse(vec3 p) {
    vec3 q = p - AT; float along = dot(q, WAY), beside = length(q - WAY * along);
    return vec2(0.35 + (along + 0.55 + beside * 0.88) * 1.15, exp(-beside * 4.2));
  }
`;
const HEX: Vec3[] = [];
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.abs(i + j) <= 3) HEX.push([(i + j / 2) * 0.2, 0, j * 0.1732]);
const DEEP = 17;
const SENSORS = specks({
  count: HEX.length * DEEP * 2,
  make: (_, i) => {
    const string = HEX[Math.floor(i / 2 / DEEP)] ?? HEX[0]!;
    return { at: [string[0], 0.42 - (Math.floor(i / 2) % DEEP) * 0.075, string[2]], colour: '#8ec6cf', size: i % 2 ? 0.11 : 0.022, strength: i % 2 ? 0 : 1 };
  },
  move: `${EVENT} vec3 move(vec3 p) {
    vec2 g = glimpse(p); float t = since() - g.x, halo = step(0.05, own.x);
    float on = step(0.0, t) * exp(-max(t, 0.0) * 0.42) * g.y;
    // First seen is white, then mint, and blue at the end.
    float late = clamp((g.x - 0.35) / 1.7, 0.0, 1.0);
    vec3 c = late < 0.5 ? mix(vec3(1.0, 0.97, 0.9), vec3(0.35, 1.0, 0.8), late * 2.0) : mix(vec3(0.35, 1.0, 0.8), vec3(0.15, 0.45, 1.0), late * 2.0 - 1.0);
    vTint.rgb = mix(vTint.rgb, c, clamp(on * 4.0, 0.0, 1.0));
    vTint.a = halo > 0.5 ? on * 1.7 : 0.6 + on * 4.0;
    grow = halo > 0.5 ? 0.6 + 1.5 * on : 1.0 + 2.2 * on;
    return p;
  }`,
});
const CABLES = threads({
  count: HEX.length, points: 2, width: 0.0028, strength: 0.8, colour: '#5fa3ad',
  path: `vec3 path(float s, float id) { vec2 at = vec2(0.0); ${HEX.map(([x, , z], i) => `if (id == ${i}.0) at = vec2(${x.toFixed(4)}, ${z.toFixed(4)});`).join(' ')} vTint.a = 0.42; return vec3(at.x, 0.85 - s * 1.63, at.y); }`,
});
/** The neutrino's own way: not seen by anybody, and from the hit on the blue light of what it knocked out. */
const TRACK = threads({
  count: 46, points: 40, width: 0.006, strength: 1.6, helpers: EVENT,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float t = since(), front = (t - 0.35) / 1.15 - 0.55;
      if (id < 1.0) {
        float along = -1.9 + s * 1.5; vTint = vec4(0.75, 0.85, 1.0, 0.30 * step(along, front + 0.15) * exp(-max(t - 1.0, 0.0) * 0.8)); wide = 0.7;
        return AT + WAY * along;
      }
      if (id < 2.0) {
        float along = -0.40 + s * 1.3; vTint = vec4(0.65, 0.92, 1.0, step(along, front) * exp(-max(t - 0.9, 0.0) * 0.38) * smoothstep(0.9, 0.6, along)); wide = 1.6;
        return AT + WAY * along;
      }
      // A cone of blue light spreads around it.
      float turn = id * 2.39996, along = -0.40 + luck.x * 1.1;
      vec3 a = normalize(cross(WAY, vec3(0.0, 1.0, 0.0))), b = cross(WAY, a);
      float out_ = (front - along) * 0.8; 
      vTint = vec4(0.12, 0.45, 1.0, step(0.0, out_) * exp(-out_ * 2.4) * 1.3 * s * exp(-max(t - 0.9, 0.0) * 0.3)); wide = 0.8;
      out_ = max(out_, 0.0) * (0.55 + 0.45 * s);
      return AT + WAY * (along + out_ * 0.88) + (a * cos(turn) + b * sin(turn)) * out_;
    }`,
});

/** Two jets that a feeding black hole throws out, and what flies away from it in all directions. */
const JETS = threads({
  count: 150, points: 60, width: 0.006, strength: 1.4, colour: (random) => pick(random, ['#9fc6ff', '#e4efff', '#c7a6ff']), tilt: [0.16, 0, -0.2],
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float side = mod(id, 2.0) * 2.0 - 1.0, flare = poked < 9.0 ? smoothstep(0.0, 0.6, poked) * smoothstep(9.0, 4.0, poked) : 0.0;
      float turn = luck.x * 6.2832 + s * 9.0 * side - time * 0.8, out_ = (0.006 + 0.075 * s * s + 0.018 * s) * sqrt(luck.y);
      float knots = 0.5 + 0.5 * sin(s * 34.0 - time * 3.4 + luck.z * 1.4);
      vTint.a = pow(1.0 - s, 1.3) * (0.10 + 0.30 * knots * knots + flare * 0.6) * smoothstep(0.0, 0.05, s);
      return vec3(cos(turn) * out_, side * s * 0.86, sin(turn) * out_);
    }`,
});
const SENT = threads({
  count: 260, points: 4, width: 0.0052, strength: 1.8, colour: (random) => pick(random, ['#8fd0ff', '#cfe9ff', '#7fe0d0']),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float up = luck.x * 2.0 - 1.0, turn = luck.y * 6.2832;
      vec3 way = vec3(cos(turn) * sqrt(1.0 - up * up), up, sin(turn) * sqrt(1.0 - up * up));
      float burst = poked < 9.0 ? (poked - 0.5) * 0.34 - luck.z * 0.7 : -1.0;
      float calm = fract(luck.z + time * 0.05) * 1.3;
      bool first = id < 200.0;
      float r = (first ? burst : calm) + s * 0.10;
      vTint.a = step(0.03, r) * s * s * smoothstep(1.35, 0.7, r) * (first ? 1.0 : 0.6);
      return way * max(r, 0.0);
    }`,
});
const CORE = card({
  size: 0.5, front: true,
  paint: /* glsl */ `
    vec4 paint(vec2 p) {
      float r = length(p), a = atan(p.y, p.x);
      float flare = poked < 9.0 ? smoothstep(0.0, 0.5, poked) * exp(-max(poked - 0.5, 0.0) * 0.5) : 0.0;
      float rays = pow(noise(vec3(cos(a) * 4.0, sin(a) * 4.0, time * 0.2)), 3.0) * exp(-r * 4.0);
      return vec4(mix(vec3(1.0, 0.95, 0.88), vec3(0.7, 0.8, 1.0), smoothstep(0.0, 0.4, r)) * (exp(-r * r * 240.0) * 2.0 + (exp(-r * 7.0) * 0.6 + rays * 2.5) * (0.35 + 2.6 * flare)) * smoothstep(1.0, 0.7, r), 1.0);
    }`,
});
const DISTANT = specks({ count: 700, make: (random) => ({ at: [bell(random) * 1.6, bell(random) * 1.0, bell(random) * 1.4], colour: pick(random, ['#cfe6ee', '#ffffff', '#ffd9ac']), size: 0.005 + random() ** 8 * 0.02, strength: 0.6 }) });

const scenes: Scenes = {
  through: { Thing: together(BODY, RAIN, HIT), radius: 1, room: 0.93, from: [0.25, 0.05, 1] },
  sun: { Thing: together(OPEN_SUN, RAYS), radius: 1, room: 1.05, from: [0.3, 0.22, 1] },
  change: { Thing: together(STRANDS, TRAVELLER), radius: 1.1, room: 1.05, from: [0.38, 0.3, 1] },
  ice: { Thing: together(CABLES, SENSORS, TRACK, Station), radius: 1, room: 0.9, from: [0.35, 0.36, 1] },
  far: { Thing: together(DISTANT, galaxy({ arms: 2, twist: 3.1, radius: 0.92, stars: 1, spin: 0.25, tilt: [0.16, 0, -0.2] }), blackHole({ radius: 0.012, diskAmount: 0.6 }), JETS, SENT, CORE), radius: 1, room: 0.86, from: [0.2, 0.42, 1] },
};

export default scenes;
