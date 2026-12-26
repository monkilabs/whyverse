import type { Backdrop, Scenes } from '@stage';
import { specks, threads, together, volume } from '@stage/things';
import { Cup, Plug, Tub } from './scene/Vessels';

export const backdrop: Backdrop = 'motes';

/** Below this, helium has no friction. */
const SUPER = 'float super_() { return smoothstep(0.62, 0.78, dial); }';

const POOL = volume({
  radius: 0.62, steps: 30, at: [0, -0.02, 0],
  look: `${SUPER} vec4 look(vec3 p) {
    p *= 0.62; float r = length(p.xz), boil = 1.0 - super_();
    float top = 0.10 + 0.010 * boil * sin(p.x * 34.0 + time * 6.0) * sin(p.z * 29.0 - time * 5.0) + 0.05 * smoothstep(0.30, 0.385, r) * smoothstep(0.30, 0.385, r);
    float in_ = smoothstep(0.392, 0.38, r) * smoothstep(top, top - 0.014, p.y) * smoothstep(-0.40, -0.385, p.y), rim = smoothstep(top - 0.035, top, p.y);
    return vec4(mix(vec3(0.05, 0.30, 0.44), vec3(0.50, 0.90, 1.0), rim * 0.9) * in_ * 2.0, in_ * 1.3);
  }`,
});
const BUBBLES = specks({
  count: 260, solid: true, shine: 1, noise: true,
  make: (random) => { const turn = random() * 6.2832, r = 0.36 * Math.sqrt(random()); return { at: [Math.cos(turn) * r, random(), Math.sin(turn) * r], colour: '#cfeef4', size: 0.012 + random() ** 3 * 0.03 }; },
  move: `${SUPER} vec3 move(vec3 p) { float on = 1.0 - super_(), t = fract(p.y + time * (0.2 + seed * 0.3)); grow = on * (0.5 + 0.7 * t); vTint.a = 0.32 * on * smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.94, t); return vec3(p.x + 0.015 * sin(time * 6.0 + seed * 50.0), -0.38 + t * 0.46, p.z); }`,
});
/** The film: up the inside, over the rim, and down the outside to the drops. */
const FILM = threads({
  count: 340, points: 70, width: 0.0075, strength: 1.5, colour: '#8fe0ff',
  helpers: `${SUPER} vec2 side_(float s) {
    if (s < 0.24) return vec2(0.392, mix(0.10, 0.36, s / 0.24));
    if (s < 0.32) { float a = (s - 0.24) / 0.08 * 3.14159; return vec2(0.424 - cos(a) * 0.034, 0.36 + sin(a) * 0.034); }
    if (s < 0.86) return vec2(0.462, mix(0.36, -0.42, (s - 0.32) / 0.54));
    float a = (s - 0.86) / 0.14; return vec2(mix(0.462, 0.03, a), -0.42 - 0.062 * sin(a * 1.5708));
  }`,
  path: `vec3 path(float s, float id) {
    float on = super_(), t = fract(luck.x + time * (0.035 + 0.02 * luck.y)), at = clamp(t * 1.12 - (1.0 - s) * 0.14, 0.0, 1.0);
    vec2 q = side_(at); float turn = luck.z * 6.2832 + 0.10 * sin(at * 7.0 + luck.w * 20.0);
    vTint.a = on * s * smoothstep(0.0, 0.03, at) * smoothstep(1.0, 0.94, at) * (0.35 + 0.55 * luck.w);
    return vec3(cos(turn) * q.x, q.y, sin(turn) * q.x);
  }`,
});
const DROPS = specks({
  count: 7, solid: true, shine: 1, make: (_, i) => ({ at: [i / 7, 0, 0], colour: '#a9e6f6', size: 0.058 }),
  move: `${SUPER} vec3 move(vec3 p) { float t = fract(p.x + time * 0.16), hang = smoothstep(0.0, 0.45, t), fall = max(0.0, t - 0.45); grow = hang * super_(); vTint.a = super_() * smoothstep(0.86, 0.76, t); float only = step(p.x, 0.60) * step(t, 0.86); grow *= only; return vec3(0.012 * sin(p.x * 40.0), -0.50 - fall * fall * 2.6, 0.012 * cos(p.x * 50.0)); }`,
});

/** The plug of packed powder, and what gets through it. */
const UPPER = volume({
  radius: 0.66, steps: 28, at: [0, 0.38, 0],
  look: `${SUPER} vec4 look(vec3 p) { p *= 0.66; float r = length(p.xz), top = 0.30 - 0.05 * super_(); float in_ = smoothstep(0.292, 0.28, r) * smoothstep(top, top - 0.014, p.y) * step(-0.27, p.y), rim = smoothstep(top - 0.035, top, p.y); return vec4(mix(vec3(0.05, 0.30, 0.44), vec3(0.50, 0.90, 1.0), rim * 0.9) * in_ * 2.4, in_ * 1.5); }`,
});
const GRAINS = specks({
  count: 2600, solid: true, shine: 0.35,
  make: (random) => { const turn = random() * 6.2832, r = 0.275 * Math.sqrt(random()), tone = random(); return { at: [Math.cos(turn) * r, 0.10 - random() * 0.30, Math.sin(turn) * r], colour: tone < 0.5 ? '#b9a27c' : tone < 0.8 ? '#8f7a5c' : '#d8c8a4', size: 0.036 }; },
  move: 'vec3 move(vec3 p) { vShade = 0.45 + 0.65 * smoothstep(-0.28, 0.28, p.z); return p; }',
});
const THROUGH = threads({
  count: 150, points: 60, width: 0.0055, strength: 1.7, colour: '#8fe0ff', through: true,
  helpers: SUPER,
  path: `vec3 path(float s, float id) {
    float on = super_(), t = fract(luck.x + time * (0.10 + 0.06 * luck.y)), at = t * 1.15 - (1.0 - s) * 0.15;
    float turn = luck.z * 6.2832, r = 0.25 * sqrt(luck.w), y = 0.11 - at * 0.32;
    // It finds its way between the grains.
    vec3 p = vec3(cos(turn) * r, y, sin(turn) * r) + (vec3(noise(vec3(id * 3.0, y * 28.0, 1.0)), 0.5, noise(vec3(y * 28.0, id * 5.0, 7.0))) - 0.5) * 0.10;
    vTint.a = on * s * 0.55 * smoothstep(0.0, 0.05, at) * smoothstep(1.0, 0.95, at); return p;
  }`,
});
const RAIN = specks({
  count: 170, solid: true, shine: 1,
  make: (random) => { const turn = random() * 6.2832, r = 0.24 * Math.sqrt(random()); return { at: [Math.cos(turn) * r, random(), Math.sin(turn) * r], colour: '#a9e6f6', size: 0.022 + random() * 0.016 }; },
  move: `${SUPER} vec3 move(vec3 p) { float t = fract(p.y + time * (0.5 + 0.2 * seed)); vTint.a = super_() * smoothstep(1.0, 0.94, t); grow = super_() * smoothstep(0.0, 0.15, t); return vec3(p.x * (1.0 - t * 0.35), -0.21 - t * t * 0.52, p.z * (1.0 - t * 0.35)); }`,
});
const LOWER = volume({
  radius: 0.5, steps: 24, at: [0, -0.66, 0],
  look: `${SUPER} vec4 look(vec3 p) { p *= 0.5; float r = length(p.xz), top = -0.20 + 0.16 * super_(); float in_ = smoothstep(0.342, 0.33, r) * smoothstep(top, top - 0.014, p.y) * step(-0.215, p.y), rim = smoothstep(top - 0.03, top, p.y); return vec4(mix(vec3(0.05, 0.30, 0.44), vec3(0.50, 0.90, 1.0), rim * 0.9) * in_ * 2.4, in_ * 1.5); }`,
});

/** Atoms as waves: small and apart while it is warm, wide and one in the cold. */
const WAVES = volume({
  radius: 1.02, steps: 40,
  look: `
    vec3 seat(float n) { float a = n * 2.39996, y = 1.0 - (n + 0.5) / 13.0 * 2.0, r = sqrt(1.0 - y * y); return vec3(cos(a) * r, y, sin(a) * r) * (0.40 + 0.22 * fract(n * 0.618)); }
    vec4 look(vec3 p) {
      float cold = smoothstep(0.0, 1.0, dial), wide = mix(0.075, 0.40, cold * cold), sum = 0.0, ripple = 0.0, one = smoothstep(0.62, 0.95, dial);
      for (int i = 0; i < 26; i++) {
        float n = float(i); vec3 at = seat(mod(n, 13.0)); if (n > 12.5) at = -at.yzx * 0.8;
        at += (1.0 - cold) * 0.20 * vec3(sin(time * (1.1 + fract(n * 0.37)) + n), cos(time * (0.9 + fract(n * 0.71)) + n * 2.0), sin(time * (1.3 - fract(n * 0.53)) + n * 3.0));
        float d = length(p - at), g = exp(-d * d / (wide * wide)); sum += g; ripple += g * cos(d * mix(70.0, 22.0, cold) - time * 3.0);
      }
      float r = length(p), whole = exp(-r * r * 2.6) * (0.75 + 0.25 * cos(r * 20.0 - time * 2.0));
      float here = mix(sum * mix(1.0, 0.30, cold) * (0.65 + 0.35 * ripple / max(sum, 0.001)), whole * 1.35, one) * smoothstep(1.0, 0.8, r);
      return vec4(mix(vec3(0.10, 0.45, 0.95), vec3(0.75, 0.96, 1.0), clamp(here * 0.7, 0.0, 1.0)) * here * 2.6, here * 0.9);
    }`,
});
const DOTS = specks({
  count: 26,
  make: (_, n) => { const k = n % 13, a = k * 2.39996, y = 1 - ((k + 0.5) / 13) * 2, r = Math.sqrt(1 - y * y), far = 0.40 + 0.22 * ((k * 0.618) % 1); const at: [number, number, number] = [Math.cos(a) * r * far, y * far, Math.sin(a) * r * far]; return { at: n < 13 ? at : [-at[1] * 0.8, -at[2] * 0.8, -at[0] * 0.8], colour: '#ffffff', size: 0.05 + n * 1e-5, strength: 3 }; },
  move: `vec3 move(vec3 p) { float cold = smoothstep(0.0, 1.0, dial), n = floor((own.x - 0.05) * 1e5 + 0.5); vTint.a *= 1.0 - smoothstep(0.5, 0.85, dial);
    return p + (1.0 - cold) * 0.20 * vec3(sin(time * (1.1 + fract(n * 0.37)) + n), cos(time * (0.9 + fract(n * 0.71)) + n * 2.0), sin(time * (1.3 - fract(n * 0.53)) + n * 3.0)); }`,
});

const scenes: Scenes = {
  cup: { Thing: together(Cup, POOL, BUBBLES, FILM, DROPS), radius: 1, room: 0.82, middle: [0, 0.16], from: [0.12, 0.2, 1] },
  leak: { Thing: together(Plug, UPPER, GRAINS, THROUGH, RAIN, LOWER), radius: 1, room: 0.96, middle: [0.1, -0.08], from: [0.12, 0.14, 1] },
  whirl: { Thing: Tub, radius: 1, room: 0.9, middle: [0, -0.25], from: [0.2, 0.6, 1] },
  wave: { Thing: together(WAVES, DOTS), radius: 1, room: 0.95 },
};

export default scenes;
