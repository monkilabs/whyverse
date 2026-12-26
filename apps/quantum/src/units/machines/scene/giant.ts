import { specks, threads, together, volume } from '@stage/things';
import type { Vec3 } from '@stage';

/** Six atoms around the one in the middle, each in its own tweezers of light. */
const NEXT = 0.74;
const PLACES: Vec3[] = [[0, 0, 0], ...Array.from({ length: 6 }, (_, i): Vec3 => [Math.cos(i * 1.0472 + 0.3) * NEXT, 0, Math.sin(i * 1.0472 + 0.3) * NEXT])];

/**
 * The dial lifts the electron of the middle atom step by step, from the first to the ninth. A step's ring grows with the square of its number,
 * as in a real atom. How far the neighbours feel the giant grows almost as fast, and always reaches beyond its edge.
 */
const GIANT = /* glsl */ `
  float wanted() { return 1.0 + 8.0 * dial; }
  /* The step it stands on, and on the way between two steps how far it has come. */
  float rung() { float n = wanted(); return floor(n) + smoothstep(0.3, 0.7, fract(n)); }
  float ringOf(float n) { return 0.43 * n * n / 81.0; }
  float reach() { return 1.06 * pow(rung() / 9.0, 1.85); }
  vec3 place(float id) { float a = (id - 1.0) * 1.0472 + 0.3; return id < 0.5 ? vec3(0.0) : vec3(cos(a), 0.0, sin(a)) * ${NEXT}; }
  float blocked() { return smoothstep(0.66, 0.84, reach()); }
  /* As long as nothing holds them back, the neighbours' electrons jump up in the laser light too, and fall down again. */
  float hop(float id) { return smoothstep(0.1, 0.55, sin(time * 0.9 + id * 2.1)) * (1.0 - blocked()); }
`;

/** Each pair of tweezers: a laser beam that is narrowest, and brightest, where the atom sits. */
const TWEEZERS = threads({
  count: PLACES.length * 34, points: 60, width: 0.0042, strength: 1.5, colour: '#ff4a24', helpers: GIANT,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = luck.x * 6.2832, y = (s - 0.5) * 1.05, tight = 0.022, r = sqrt(luck.y) * sqrt(tight * tight + y * y * 0.045);
      vTint.a = 0.5 * exp(-y * y * 9.0) * (0.35 + 0.65 * luck.z) * (0.8 + 0.2 * sin(y * 30.0 - time * 3.0 + luck.w * 6.0));
      return place(mod(id, ${PLACES.length}.0)) + vec3(cos(a) * r, y, sin(a) * r);
    }`,
});

/** The atoms. A neighbour that is held back turns from gold to blue. */
const ATOMS = specks({
  count: PLACES.length * 2,
  make: (_, i) => ({ at: PLACES[Math.floor(i / 2)] ?? [0, 0, 0], colour: i % 2 ? '#ff9a3a' : '#fff0d0', size: i % 2 ? 0.2 : 0.055, strength: i % 2 ? 0.7 : 2.4 }),
  move: `${GIANT} vec3 move(vec3 p) {
    float held_ = blocked() * step(0.1, length(p));
    vTint.rgb = mix(vTint.rgb, own.x > 0.1 ? vec3(0.10, 0.42, 0.85) : vec3(0.75, 0.92, 1.0), held_);
    return p;
  }`,
});

/** The electron: not at one place, but a wave that closes on itself. On a higher step, more of its swings fit around. */
const ELECTRON = threads({
  count: 76, points: 420, width: 0.0036, strength: 1.35, helpers: GIANT,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = s * 6.2832, n = wanted(), r = ringOf(rung()), swings = floor(n + 0.5);
      float part = id / 76.0 * 6.2832;
      // Between two steps it is flat for a moment: there, no whole number of swings would fit.
      float still = abs(fract(n) * 2.0 - 1.0);
      float swell = sin(a * swings - time * 1.6) * (0.012 + 0.13 * r) * smoothstep(0.0, 0.35, still) + 0.004 + 0.02 * r;
      vTint.rgb = mix(vec3(1.0, 0.62, 0.2), vec3(1.0, 0.88, 0.6), luck.x);
      vTint.a = (0.10 + 0.30 * luck.y) * mix(0.3, 1.0, smoothstep(0.0, 0.3, r)); wide = 0.65 + 0.35 * luck.z;
      return vec3(cos(a), 0.0, sin(a)) * (r + cos(part) * swell * 0.75) + vec3(0.0, sin(part) * swell, 0.0);
    }`,
});

/** The steps it can stand on, and the edge up to which the others feel it. */
const LINES = threads({
  count: 9 + 5, points: 300, width: 0.0036, strength: 1.4, colour: '#94d2bd', helpers: GIANT,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = s * 6.2832;
      if (id < 9.0) { vTint.a = 0.26; return vec3(cos(a), 0.0, sin(a)) * ringOf(id + 1.0); }
      float k = (id - 9.0) / 5.0, on = smoothstep(2.0, 4.0, rung());
      // Weaker and weaker waves run outwards to the edge.
      float r = id < 9.5 ? reach() : mix(ringOf(rung()) * 1.12, reach(), fract(k + time * 0.09));
      vTint.rgb = vec3(0.25, 0.62, 1.0);
      vTint.a = on * (id < 9.5 ? 0.45 + 0.55 * pow(0.5 + 0.5 * cos(a * 48.0), 4.0) : 0.4 * smoothstep(reach(), ringOf(rung()), r));
      return vec3(cos(a) * r, 0.0, sin(a) * r);
    }`,
});

/** The neighbours' own electrons, small ones: they come up only while nothing holds them back. */
const HOPS = threads({
  count: 6 * 14, points: 120, width: 0.0036, strength: 1.5, colour: '#ffc46a', helpers: GIANT,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float which = 1.0 + mod(id, 6.0), up = hop(which), a = s * 6.2832, part = luck.x * 6.2832;
      float r = 0.15 * up, swell = sin(a * 5.0 - time * 1.6) * 0.016 * up + 0.004;
      vTint.a = up * (0.25 + 0.5 * luck.y);
      return place(which) + vec3(cos(a), 0.0, sin(a)) * (r + cos(part) * swell) + vec3(0.0, sin(part) * swell, 0.0);
    }`,
});

/** What the far electron does to the space around it. */
const FIELD = volume({
  radius: 1.1, steps: 26,
  look: `${GIANT} vec4 look(vec3 p) {
    p *= 1.1; float r = length(p.xz), far_ = reach(), n = soft(p * 0.7 + vec3(0.0, time * 0.01, 0.0)).r;
    float in_ = smoothstep(far_, far_ * 0.35, r) * exp(-p.y * p.y * 70.0) * smoothstep(2.0, 5.0, rung());
    return vec4(vec3(0.06, 0.26, 0.55) * in_ * (0.35 + n) * 1.5, 0.0);
  }`,
});

export const giant = together(FIELD, TWEEZERS, LINES, HOPS, ELECTRON, ATOMS);
