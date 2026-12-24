import type { Scenes, Vec3 } from '@stage';
import { bell, blackHole, card, inBall, pick, specks, star, threads, together, WORLDS } from '@stage/things';

/** Four planets around something heavy. What it is, a press decides. They go on all the same. */
const PLANETS = specks({
  count: 4, solid: true, shine: 0.2,
  make: (_, i) => ({ at: [[0.42, 0.58, 0.76, 0.98][i] ?? 1, i * 1.9, 1], colour: ['#a89a88', '#d9b27a', '#3f7f9a', '#b0532f'][i] ?? '#fff', size: [0.06, 0.095, 0.1, 0.08][i] ?? 0.06 }),
  move: 'vec3 move(vec3 p) { float a = p.y + p.z * time * 0.22 / pow(p.x, 1.5); return vec3(cos(a) * p.x, 0.0, sin(a) * p.x); }',
  skin: `${WORLDS} vec3 skin(vec3 n, float seed, vec3 colour) { return world(n, seed, colour) * 1.1; }`,
});
/** Their paths, brighter where a planet has just been. */
const WAYS = threads({
  count: 4, points: 240, width: 0.0042, strength: 1.4, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float r = id < 1.0 ? 0.42 : id < 2.0 ? 0.58 : id < 3.0 ? 0.76 : 0.98;
      float a = id * 1.9 + time * 0.22 / pow(r, 1.5) - (1.0 - s) * 6.2832;
      vTint.a = 0.12 + 0.75 * pow(s, 4.0);
      return vec3(cos(a) * r, 0.0, sin(a) * r);
    }`,
});
const SUN = star({ radius: 0.17, colours: ['#7a1c02', '#ff9a24', '#fff0b0'], glow: ['#ffb866', '#fff1de'], reach: 3.6 });
/** Covers the Sun with a dark disk and a thin ring of bent light. */
const SWAP = card({
  size: 0.72, solid: true, front: true,
  paint: /* glsl */ `
    vec4 paint(vec2 p) {
      float on = clamp(poked * 1.6, 0.0, 1.0) * clamp(9.0 - poked, 0.0, 1.0);
      float r = length(p);
      float ring = exp(-pow((r - 0.1) * 60.0, 2.0)) * 0.8;
      float cover = smoothstep(1.0, 0.72, r);
      return vec4(vec3(0.75, 0.82, 1.0) * ring + vec3(0.004, 0.005, 0.012), on * max(cover * 0.97, ring));
    }`,
});

/** Stars that race around the dark middle, on long narrow paths. */
const KEPLER = /* glsl */ `
  float part(float n) { return fract(sin(n * 127.1) * 43758.5); }
  vec3 orbit(float k, float before) {
    float big = 0.3 + 0.65 * part(k), e = 0.35 + 0.55 * part(k + 7.0);
    float m = part(k + 3.0) * 6.2832 + time * (0.1 + 2.4 * dial * dial) / pow(big, 1.5) - before;
    // Kepler: slow far out, fast close in.
    float E = m; for (int i = 0; i < 6; i++) E = m + e * sin(E);
    vec2 o = vec2(big * (cos(E) - e), big * sqrt(1.0 - e * e) * sin(E));
    float w = part(k + 11.0) * 6.2832, tip = (part(k + 17.0) - 0.5) * 2.4;
    vec3 q = vec3(o.x * cos(w) - o.y * sin(w), 0.0, o.x * sin(w) + o.y * cos(w));
    return vec3(q.x, q.z * sin(tip) * 0.8, q.z * cos(tip));
  }
`;
const STARS = 18;
const RACERS = specks({
  count: STARS * 2,
  make: (random, i) => ({ at: [Math.floor(i / 2) + 1, 0, 0], colour: i % 2 ? pick(random, ['#8fc8e8', '#e8c080']) : '#ffffff', size: i % 2 ? 0.10 : 0.034, strength: i % 2 ? 0.5 : 3 }),
  move: `${KEPLER} vec3 move(vec3 p) { return orbit(p.x, 0.0); }`,
});
/** The whole path of each, as measured over thirty years, and a tail where it has just been. */
const TRACKS = threads({
  count: STARS * 2, points: 200, width: 0.0042, strength: 1.5, colour: '#94d2bd',
  helpers: KEPLER,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float k = mod(id, ${STARS}.0) + 1.0;
      if (id < ${STARS}.0) { vTint.a = 0.16; wide = 0.7; return orbit(k, (1.0 - s) * 6.2832); }
      vTint.rgb = mix(vec3(0.55, 0.85, 0.95), vec3(1.0, 0.75, 0.42), part(k + 5.0));
      vTint.a = s * s * 0.95;
      return orbit(k, (1.0 - s) * 1.1);
    }`,
});
const GLOW = blackHole({ radius: 0.028, diskAmount: 0.8 });
const CROWD = specks({ count: 9000, make: (random) => { const [x, y, z] = inBall(random, 0.62); return { at: [x * 1.5, y * 1.2, z * 1.5] as Vec3, colour: pick(random, ['#ffd9b0', '#ff9f66', '#cfe6ee', '#ffe9cc']), size: 0.005 + random() ** 9 * 0.03, strength: 0.75 }; }, spin: 0.1 });

/** The picture of 2019, redrawn: a blurred ring, brighter below. The dial brings it into focus. */
const RING = card({
  size: 1.25,
  paint: /* glsl */ `
    vec4 paint(vec2 p) {
      float soft = mix(0.5, 0.17, smoothstep(0.0, 0.85, dial));
      float r = length(p), a = atan(p.y, p.x);
      float swirl = noise(vec3(cos(a) * 1.6, sin(a) * 1.6, time * 0.15)) - 0.5;
      float ring = exp(-pow((r - 0.45) / soft, 2.0));
      float knots = 0.72 - 0.36 * sin(a + 0.35) + 0.14 * sin(a * 3.0 + 1.0) * dial + swirl * 0.5 * dial;
      float light = ring * max(knots, 0.06) * mix(0.5, 1.0, dial);
      vec3 colour = mix(vec3(0.5, 0.05, 0.0), vec3(1.0, 0.42, 0.06), smoothstep(0.05, 0.45, light));
      colour = mix(colour, vec3(1.0, 0.9, 0.6), smoothstep(0.55, 1.05, light));
      // With all telescopes together one can even see which way its light swings: the magnetic field, drawn as fine lines.
      float along = log(max(r, 0.02)) * 1.0 + a * 0.45, field = noise(vec3(cos(a - log(max(r, 0.02)) * 2.2) * 26.0, sin(a - log(max(r, 0.02)) * 2.2) * 26.0, along * 1.4));
      colour *= 1.0 + (field - 0.5) * 1.1 * smoothstep(0.7, 1.0, dial);
      return vec4(colour * smoothstep(0.0, 0.3, light) * 1.15 * smoothstep(1.0, 0.75, r), 1.0);
    }`,
});

/** A star that circles around nothing we can see. */
const PARTNER = specks({
  count: 4,
  make: (_, i) => ({ at: [i, 0, 0], colour: ['#ffffff', '#ffe9b8', '#ffc870', '#ff9f50'][i] ?? '#fff', size: [0.16, 0.3, 0.55, 1][i] ?? 1, strength: [5, 0.9, 0.35, 0.16][i] ?? 1 }),
  move: 'vec3 move(vec3 p) { float a = time * 0.35 + 0.8; return vec3(cos(a) * 0.95, sin(a) * 0.12, sin(a) * 0.95); }',
});
const TRACK = threads({
  count: 1, points: 260, width: 0.0045, strength: 1.5, colour: '#ee9b52',
  path: 'vec3 path(float s, float id) { float a = time * 0.35 + 0.8 - (1.0 - s) * 6.2832; vTint.a = 0.12 + 0.85 * pow(s, 3.0); return vec3(cos(a) * 0.95, sin(a) * 0.12, sin(a) * 0.95); }',
});
/** Behind the sleeper: a field of stars, so that there is something to bend. */
const FIELD = specks({ count: 5200, make: (random) => ({ at: [bell(random) * 1.2, bell(random) * 0.75, -2.5 + random()], colour: pick(random, ['#cfe6ee', '#ffffff', '#ffd9ac']), size: 0.008 + random() ** 8 * 0.055, strength: 0.9 }) });

const scenes: Scenes = {
  hole: { Thing: blackHole({ radius: 0.19 }), radius: 1.35, room: 1.06, from: [0, 0.13, 1] },
  fall: { Thing: blackHole({ radius: 0.19, disk: ['#fff0d8', '#e8862e'], diskAmount: 0.75 }), radius: 1.35, room: 1.06, from: [-0.25, 0.42, 1] },
  calm: { Thing: together(WAYS, PLANETS, SUN, SWAP), radius: 1, room: 1, from: [0.1, 0.5, 0.9] },
  heart: { Thing: together(CROWD, GLOW, TRACKS, RACERS), radius: 1, room: 0.95 },
  photo: { Thing: RING, radius: 1, room: 0.95 },
  asleep: { Thing: together(FIELD, blackHole({ radius: 0.085, diskAmount: 0, haze: '#0a3a48' }), TRACK, PARTNER), radius: 1, room: 1.14, from: [0, 0.4, 0.92] },
};

export default scenes;
