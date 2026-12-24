import type { Backdrop, Scenes } from '@stage';
import { card, SOLID, threads, together, volume } from '@stage/things';
import { Cage } from './scene/Cage';

export const backdrop: Backdrop = 'motes';

/**
 * A cloud that spreads, over and over. The narrower it starts, the faster it flies apart:
 * width(t) = √(w² + (t / 2w)²), the exact rule for a free particle.
 */
const WIDTH = /* glsl */ `
  float t_() { return fract(time * 0.16) * 0.16; }
  float width_(float t) { float w = mix(0.33, 0.045, pow(dial, 0.6)); return sqrt(w * w + pow(t / (2.0 * w), 2.0) * 0.16); }
  float fade_() { float t = t_(); return smoothstep(0.0, 0.012, t) * smoothstep(0.16, 0.13, t); }
`;
const SPREAD = volume({
  steps: 46,
  look: /* glsl */ `
    ${WIDTH}
    vec4 look(vec3 p) {
      float w = width_(t_()), r = length(p);
      vec4 n = soft(p * (0.16 / (w + 0.06)) + 0.2), m = fine(p * (0.2 / (w + 0.06)) + n.xyz * 0.25);
      float likely = exp(-r * r / (2.0 * w * w));
      float dense = min(0.02 / (w * w * w), 14.0);
      float here = likely * (0.25 + 1.3 * smoothstep(0.3, 0.75, n.r * 0.45 + m.g * 0.55)) * dense * fade_() * smoothstep(1.0, 0.7, r);
      vec3 tone = mix(vec3(0.03, 0.42, 0.44), vec3(0.55, 0.92, 0.80), smoothstep(0.0, 1.2, here));
      tone = mix(tone, vec3(1.0, 0.84, 0.55), smoothstep(0.8, 5.0, here));
      return vec4(tone * here * 1.5, here * 0.4);
    }`,
});
/** The speeds it may have, as lines: the longer, the faster. Pinned down, they are all over the place. */
const SPEEDS = threads({
  count: 420, points: 24, width: 0.0035, strength: 1.5,
  colour: (random) => (random() < 0.3 ? '#ee9b52' : '#94d2bd'),
  helpers: WIDTH,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float up = luck.x * 2.0 - 1.0, a = luck.y * 6.2832;
      vec3 way = vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up));
      float far = sqrt(-2.0 * log(luck.z + 0.002)) * 0.95;
      float t = t_(), now = width_(t), before = width_(max(t - 0.022, 0.0));
      float r = far * mix(before, now, s);
      vTint.a = s * 0.65 * fade_() * smoothstep(1.1, 0.8, r) * smoothstep(0.0, 0.02, far * (now - before));
      return way * r;
    }`,
});

/** A football in flight, seen through a camera: the longer the shutter is open, the longer the streak. */
const SHOT = card({
  size: 1.2, solid: true,
  paint: /* glsl */ `
    ${SOLID}
    /* The panels of a football: every direction is folded into one corner of the pattern, and there only two faces are left. */
    vec2 panel(vec3 p) {
      const vec3 fold = vec3(-0.809017, 0.309017, 0.5);
      for (int i = 0; i < 4; i++) { p = abs(p); p -= 2.0 * min(0.0, dot(p, fold)) * fold; }
      float five = dot(p, vec3(0.0, 0.525731, 0.850651)) / 2.327;
      vec2 six = vec2(dot(p, vec3(0.57735)), dot(p, vec3(0.356822, 0.0, 0.934172))) / 2.267;
      float third = dot(p, vec3(0.0, 0.934172, 0.356822)) / 2.267;
      float a = max(max(six.x, six.y), third), b = max(min(six.x, six.y), min(max(six.x, six.y), third));
      return vec2(five - a, five > a ? five - a : min(a - five, a - b));
    }
    vec4 paint(vec2 p) {
      float long_ = dial * dial * 1.15, r0 = 0.27;
      vec3 sum = vec3(0.0); float cover = 0.0;
      const int N = 22;
      float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      for (int i = 0; i < N; i++) {
        float s = (float(i) + jitter * step(0.02, dial)) / float(N) - 0.5;
        vec2 at = vec2(s * long_, 0.17 - pow(s * long_ * 1.1 + 0.15, 2.0) * 0.75 + 0.02);
        vec2 q = (p - at) / r0;
        float d = dot(q, q);
        if (d > 1.0) continue;
        vec3 n = vec3(q, sqrt(1.0 - d));
        float a = time * 0.4 + s * 4.0 * dial;
        vec3 m = vec3(n.x * cos(a) - n.y * sin(a), n.x * sin(a) + n.y * cos(a), n.z);
        m.yz = mat2(0.86, 0.51, -0.51, 0.86) * m.yz;
        vec2 e = panel(m);
        float seam = smoothstep(0.0, 0.010, e.y);
        vec3 c = mix(vec3(0.86, 0.85, 0.78), vec3(0.015, 0.05, 0.06), smoothstep(-0.001, 0.001, e.x));
        // Leather: a little round on each panel, worn, with a seam between.
        float worn = fbm(m * 9.0);
        c *= (0.35 + 0.65 * seam) * (0.86 + 0.24 * worn);
        vec3 bumpy = normalize(n + (vec3(noise(m * 60.0), noise(m * 60.0 + 9.0), 0.5) - 0.5) * 0.07);
        c = lit(c, bumpy, vec3(0.0, 0.0, 1.0), 0.35);
        float edge = smoothstep(1.0, 0.95, d);
        sum += c * edge; cover += edge;
      }
      float a = clamp(cover / mix(1.0, 7.0, smoothstep(0.0, 0.5, dial)), 0.0, 1.0);
      vec3 c = cover > 0.0 ? sum / cover : vec3(0.0);
      // The viewfinder: corners, a cross in the middle, and a scale that shows how long the shutter is open.
      vec2 f = abs(p), box = vec2(0.92, 0.62);
      vec2 near_ = abs(f - box);
      float marks = smoothstep(0.006, 0.003, near_.x) * step(box.y - 0.13, f.y) * step(f.y, box.y + 0.004) + smoothstep(0.006, 0.003, near_.y) * step(box.x - 0.13, f.x) * step(f.x, box.x + 0.004);
      marks += 0.7 * (smoothstep(0.004, 0.002, f.x) * step(f.y, 0.03) + smoothstep(0.004, 0.002, f.y) * step(f.x, 0.03)) * (1.0 - a);
      float tick = abs(fract(p.x * 20.0 + 0.5) - 0.5) / 20.0, five = abs(fract(p.x * 4.0 + 0.5) - 0.5) / 4.0;
      float low = p.y + 0.62;
      marks += step(f.x, 0.51) * (smoothstep(0.003, 0.0015, tick) * step(abs(low), 0.012) * 0.6 + smoothstep(0.004, 0.002, five) * step(abs(low), 0.028));
      float hand = p.x - (dial - 0.5);
      marks = clamp(marks, 0.0, 1.0);
      vec3 ink = vec3(0.62, 0.85, 0.78);
      float pointer = smoothstep(0.005, 0.002, abs(hand)) * step(abs(low), 0.05);
      ink = mix(ink, vec3(1.0, 0.45, 0.12) * 1.6, pointer); marks = max(marks, pointer);
      return vec4(mix(c, ink, marks), max(a, marks));
    }`,
});

/** Locked in: the smaller the box, the wilder. Each thread is a piece of a way that the electron may just have taken. */
const PRISONER = threads({
  count: 130, points: 90, width: 0.0048, strength: 1.9,
  colour: (random) => (random() < 0.5 ? '#94d2bd' : '#e9d8a6'),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float half_ = mix(0.60, 0.155, dial);
      float wild = 0.35 + 2.6 * dial * dial;
      float t = time * wild + luck.x * 200.0 + s * (0.5 + 1.2 * dial);
      vec3 q = vec3(sin(t * 2.3 + sin(t * 0.7) * 2.0), sin(t * 2.9 + 1.0 + sin(t * 0.9 + luck.y * 6.0) * 2.0), sin(t * 1.9 + 2.0 + cos(t * 1.1 + luck.z * 6.0) * 2.0));
      vTint.rgb = mix(vTint.rgb, vec3(1.0, 0.36, 0.10), dial * dial * 0.75);
      vTint.a = s * s * mix(0.4, 0.75, dial) * smoothstep(1.0, 0.95, s);
      return q * half_ * 0.93;
    }`,
});
const CHANCE = volume({
  steps: 36, radius: 1,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float half_ = mix(0.62, 0.16, dial);
      vec3 q = p / half_;
      if (max(abs(q.x), max(abs(q.y), abs(q.z))) > 1.0) return vec4(0.0);
      // The lowest wave that fits into a box: nothing at the walls, most in the middle.
      vec3 c = cos(q * 1.5708); float likely = c.x * c.x * c.y * c.y * c.z * c.z;
      vec4 n = soft(q * 0.3 + time * (0.01 + 0.05 * dial)), m = fine(q * 0.35 + n.xyz * 0.3 - time * 0.04 * dial);
      float here = likely * (0.3 + 1.6 * n.r * m.g * 1.8) / half_;
      return vec4(mix(vec3(0.05, 0.55, 0.52), vec3(1.0, 0.42, 0.14), dial * 0.85) * here * 0.75, here * 0.5);
    }`,
});

const scenes: Scenes = {
  trade: { Thing: together(SPREAD, SPEEDS), radius: 1, room: 0.86 },
  photo: { Thing: SHOT, radius: 1, room: 1.04, from: [0, 0, 1] },
  jail: { Thing: together(CHANCE, PRISONER, Cage), radius: 1, room: 0.94, from: [0.5, 0.32, 0.8] },
};

export default scenes;
