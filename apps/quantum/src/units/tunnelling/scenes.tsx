import type { Backdrop, Scenes } from '@stage';
import { specks, threads, together, volume } from '@stage/things';
import { Chip } from './scene/Chip';
import { Needle } from './scene/Needle';
import { Wall } from './scene/Wall';

export const backdrop: Backdrop = 'motes';

/**
 * A wave of chance runs at a wall: most of it comes back, in the wall it fades, and what is left goes on behind.
 * The thinner the wall, the more: e^(-2 × damping × thickness), as in the real formula.
 */
const WAVE = threads({
  count: 110, points: 420, width: 0.0038, strength: 1.9, colour: '#94d2bd',
  path: /* glsl */ `
    float hump(float x, float at) { return exp(-pow((x - at) / 0.23, 2.0)); }
    vec3 path(float s, float id) {
      float t = fract(time * 0.1), thick = mix(0.2, 0.025, dial);
      float share = exp(-thick * 17.0);
      float x = mix(-1.3, 1.3, s), now = -1.15 + t * 2.6;
      float a = id * 2.39996, out_ = sqrt((id + 0.5) / 110.0) * 0.34;
      float phase = 58.0, run = time * 9.0;
      float come = hump(x, now), back = hump(x, -2.0 * thick - now) * sqrt(1.0 - share);
      float y;
      float high;
      if (x < -thick) { y = come * sin(x * phase - run) + back * sin(-(x + 2.0 * thick) * phase - run); high = come + back; }
      else {
        // Inside, the wave does not swing any more. It only gets smaller.
        float deep = clamp((x + thick) / thick, 0.0, 1.0);
        float on = hump(max(x, 0.0), now) * exp(-thick * 8.5 * deep);
        y = on * sin(max(x, 0.0) * phase - thick * phase * (1.0 - step(0.0, x)) * 0.0 - run); high = on;
      }
      vTint.rgb = mix(vec3(0.45, 0.88, 0.76), vec3(1.0, 0.68, 0.30), smoothstep(-thick, 0.02, x));
      vTint.a = (0.05 + 0.75 * smoothstep(0.0, 0.7, high)) * (0.35 + 0.65 * luck.x) * smoothstep(0.0, 0.1, s) * smoothstep(1.0, 0.9, s) * mix(1.0, 0.55, out_ / 0.34);
      return vec3(x, sin(a) * out_ + y * 0.12, cos(a) * out_);
    }`,
});

/** Two nuclei that push each other away: they come close, stop, and then are together all the same. */
const APART = /* glsl */ `
  float t_() { return poked < 9.0 ? poked : 0.0; }
  float apart_() {
    float t = t_();
    float apart = mix(0.62, 0.3, smoothstep(0.0, 1.2, t));
    // A last gap that they do not have the strength for. They tunnel through it.
    apart = mix(apart, 0.1, smoothstep(2.0, 2.06, t));
    apart = mix(apart, 0.62, smoothstep(7.0, 8.6, t));
    return apart + 0.02 * sin(time * 6.0) * smoothstep(0.35, 0.3, apart);
  }
  float flash_() { float t = t_(); return t > 2.03 ? exp(-(t - 2.03) * 1.6) * smoothstep(9.0, 7.0, t) : 0.0; }
`;
const PROTONS = specks({
  count: 2, solid: true, shine: 0.6,
  make: (_, i) => ({ at: [i ? 1 : -1, 0, 0], colour: '#c2410c', size: 0.29 }),
  move: `${APART} vec3 move(vec3 p) { return vec3(p.x * apart_(), 0.03 * sin(time * 3.0 + p.x), 0.02 * cos(time * 2.6 + p.x)); }`,
  skin: `vec3 skin(vec3 n, float seed, vec3 colour) {
    float t = time * 1.4 + seed * 30.0, glow = 0.0;
    for (int i = 0; i < 3; i++) { float a = t + float(i) * 2.0944; vec2 q = vec2(cos(a) * 0.42, sin(a + seed * 6.0) * 0.36); glow += exp(-dot(n.xy - q, n.xy - q) * 12.0); }
    return colour * (0.45 + 0.9 * fbm(n * 3.0 + seed * 9.0 + time * 0.2)) + vec3(1.0, 0.62, 0.25) * glow * 0.9;
  }`,
});
/** The field with which they push each other away: lines that avoid each other in the middle. */
const FIELD = threads({
  count: 72, points: 60, width: 0.0042, strength: 1.6, colour: '#e9d8a6',
  helpers: APART,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float side = mod(id, 2.0) * 2.0 - 1.0, k = floor(id / 2.0);
      float apart = apart_(), up = 1.0 - 2.0 * (k + 0.5) / 36.0, a = k * 2.39996;
      vec3 way = vec3(up, cos(a) * sqrt(1.0 - up * up), sin(a) * sqrt(1.0 - up * up));
      vec3 p = vec3(side * apart, 0.0, 0.0) + way * 0.15;
      // Step by step along the sum of both pushes.
      float todo = s * 14.0;
      for (int i = 0; i < 14; i++) {
        vec3 u = p - vec3(apart, 0.0, 0.0), v = p + vec3(apart, 0.0, 0.0);
        vec3 f = u / pow(dot(u, u) + 0.002, 1.5) + v / pow(dot(v, v) + 0.002, 1.5);
        p += normalize(f) * 0.045 * clamp(todo - float(i), 0.0, 1.0);
      }
      vTint.a = (0.3 + 0.7 * pow(0.5 + 0.5 * sin(s * 12.0 - time * 5.0 + k), 3.0)) * smoothstep(1.0, 0.4, s) * mix(0.75, 0.0, smoothstep(0.2, 0.1, apart));
      return p;
    }`,
});
const PLASMA = volume({
  steps: 46,
  look: /* glsl */ `
    ${APART}
    vec4 look(vec3 p) {
      float r = length(p);
      vec4 n = soft(p * 0.55 + vec3(0.0, time * 0.02, time * 0.01)), m = fine(p * 0.7 + n.xyz * 0.45 - time * 0.012);
      float strand = 1.0 - smoothstep(0.0, 0.13, abs(n.r * 0.45 + m.g * 0.55 - 0.5));
      float here = smoothstep(1.0, 0.45, r) * (0.05 + strand * strand * (0.4 + 0.9 * m.b)) * smoothstep(0.12, 0.6, r + 0.15);
      vec3 tone = mix(vec3(0.45, 0.07, 0.01), vec3(1.0, 0.55, 0.16), strand);
      float t = t_(), wave = t > 2.03 ? exp(-pow((r - (t - 2.03) * 0.42) * 10.0, 2.0)) * smoothstep(2.4, 0.2, t - 2.03) : 0.0;
      return vec4(tone * here * 1.5 + vec3(1.0, 0.88, 0.62) * (flash_() * exp(-r * 5.0) * 7.0 + wave * (0.4 + strand) * 1.6), here * 1.4);
    }`,
});

/** The nearer the needle, the more electrons jump: a tenth of the gap more, and nearly none do. */
const JUMPS = threads({
  count: 60, points: 30, width: 0.0055, strength: 3, colour: (random) => (random() < 0.6 ? '#ffd08a' : '#94d2bd'),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float gap = mix(0.42, 0.09, dial), x = 0.42 * sin(time * 0.35);
      float t = fract(time * (1.1 + luck.x) + luck.y), a = clamp(t * 1.3 - (1.0 - s) * 0.3, 0.0, 1.0);
      float wide_ = 0.035 * sin(a * 3.1416);
      vTint.a = step(luck.w, exp(-(gap - 0.09) * 11.0)) * s;
      return vec3(x + (luck.z - 0.5) * 2.0 * wide_ + 0.012 * sin(a * 20.0 + id), -0.37 + a * (gap + 0.02), 0.12 + (luck.x - 0.5) * 2.0 * wide_);
    }`,
});

const scenes: Scenes = {
  wall: { Thing: together(Wall, WAVE), radius: 1, room: 1.13, middle: [-0.09, -0.05], from: [-0.45, 0.24, 0.86] },
  sun: { Thing: together(PLASMA, FIELD, PROTONS), radius: 1, room: 0.93, from: [0, 0.12, 1] },
  needle: { Thing: together(Needle, JUMPS), radius: 1, room: 0.94, from: [0.35, 0.36, 0.86] },
  hand: { Thing: Chip, radius: 1, room: 0.99, middle: [-0.06, -0.18], from: [0.32, 0.72, 0.62] },
};

export default scenes;
