import type { Backdrop, Scenes } from '@stage';
import { PACKET, specks, threads, together, volume } from '@stage/things';
import { Lamp, Laser } from './scene/Lamp';

export const backdrop: Backdrop = 'motes';

const RUN = 'float t_() { return fract(time * 0.26); }';

/** One photon, large. The dial gives it more energy: a shorter wave, a bluer light, a harder knock on the electron. */
const PHOTON = threads({
  count: 16, points: 260, width: 0.0075, strength: 2.3, colour: '#ffffff',
  helpers: PACKET + RUN,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float t = t_(), x = -1.25 + t * 2.9, u = (s - 0.5) * 1.0;
      float fine = mix(24.0, 92.0, dial), part = floor(id / 2.0) / 8.0;
      // Two fields that swing across each other: the electric one upright, the magnetic one lying down.
      bool other = mod(id, 2.0) > 0.5;
      vec3 q = packet(u, 0.5, fine, 0.27 * (1.0 - part * 0.88) * (other ? 0.6 : 1.0), other ? 1.5708 : 0.0);
      vTint.rgb = mix(hue(dial), vec3(1.0), part < 0.05 && !other ? 0.35 : 0.0);
      float ends = smoothstep(0.42, 0.3, x + u);
      vTint.a = (part < 0.05 ? 1.0 : 0.24) * (other ? 0.45 : 1.0) * smoothstep(0.03, 0.4, body_(u, 0.5)) * ends * smoothstep(-1.2, -0.8, x);
      wide = part < 0.05 ? 1.25 : 0.7;
      return vec3(x, 0.0, 0.0) + q;
    }`,
});
/** The shock on the electron, and the way it takes. */
const HIT = threads({
  count: 60, points: 60, width: 0.005, strength: 2.0, colour: '#ffffff',
  helpers: PACKET + RUN,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float after = max(t_() - 0.56, 0.0) / 0.44;
      vTint.rgb = hue(dial);
      if (id < 40.0) {
        float a = s * 6.2832, tip = floor(id / 5.0) / 8.0 * 3.1416;
        float r = after * (0.75 + 0.14 * mod(id, 5.0));
        vTint.a = (1.0 - after) * step(0.001, after) * (0.15 + 0.6 * dial) * 0.5;
        return vec3(0.42, 0.0, 0.0) + vec3(cos(a), sin(a) * cos(tip), sin(a) * sin(tip)) * r;
      }
      // Its trail.
      float a = luck.x * 6.2832, out_ = luck.y * 0.09;
      float far = after * mix(0.06, 0.62, dial) * s;
      vTint = vec4(0.58, 0.82, 0.74, s * s * 0.5 * step(0.001, after) * (1.0 - after * 0.6));
      return vec3(0.42 + far, after * s * dial * 0.2, 0.0) + vec3(0.0, cos(a), sin(a)) * out_;
    }`,
});
const ELECTRON = specks({
  count: 1, solid: true, shine: 1, make: () => ({ at: [0, 0, 0], colour: '#2b8f97', size: 0.27 }),
  move: `${RUN} vec3 move(vec3 p) { float after = max(t_() - 0.56, 0.0) / 0.44; return vec3(0.42 + after * mix(0.06, 0.62, dial), after * dial * 0.2, 0.0); }`,
  skin: `vec3 skin(vec3 n, float seed, vec3 colour) { float f = fbm(n * 2.4 + vec3(0.0, time * 0.4, 0.0)); return colour * (0.45 + 0.9 * f) + vec3(0.58, 0.82, 0.74) * pow(1.0 - n.z, 2.5) * 0.7; }`,
});

const ATOM = /* glsl */ `
  float ringOf(float n) { return 0.17 + 0.075 * n * n * 0.5 + 0.11 * n; }
  float at_() { return poked < 7.0 ? poked : 9.0; }
  float up_() { float t = at_(); return smoothstep(1.0, 1.15, t) * (1.0 - smoothstep(4.2, 4.35, t)); }
`;
/** An atom with its allowed rings. The electron is not at one place on its ring: it is a wave that closes on itself. */
const RINGS = threads({
  count: 4 + 2 * 60, points: 220, width: 0.0045, strength: 1.8, colour: '#94d2bd', tilt: [0.95, 0, 0.12], spin: 1.5,
  helpers: ATOM,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = s * 6.2832;
      if (id < 4.0) {
        // The rungs themselves, with marks like on an instrument.
        float r = ringOf(id);
        vTint.rgb = vec3(0.35, 0.62, 0.6); vTint.a = 0.75; wide = 0.8;
        return vec3(cos(a) * r, 0.0, sin(a) * r);
      }
      float k = id - 4.0, high = step(60.0, k), n = high * 2.0;
      float on = high > 0.5 ? up_() : 1.0 - up_();
      float part = mod(k, 60.0) / 60.0, waves = (n + 2.0) * 2.0;
      float swell = sin(a * waves * 0.5 + time * 3.0) * (0.055 + 0.02 * high);
      float b = part * 6.2832;
      // A ring of threads, thin where the wave is flat and wide where it is high.
      vec3 q = vec3(0.0, sin(b), 0.0) * swell + vec3(cos(a), 0.0, sin(a)) * cos(b) * swell * 0.75;
      vTint.rgb = mix(vec3(1.0, 0.62, 0.2), vec3(1.0, 0.86, 0.55), luck.x);
      vTint.a = on * (0.2 + 0.5 * luck.y); wide = 0.6;
      return vec3(cos(a), 0.0, sin(a)) * ringOf(n) + q;
    }`,
});
const MARKS = specks({
  count: 4 * 96, tilt: [0.95, 0, 0.12], spin: 1.5, make: (_, i) => ({ at: [Math.floor(i / 96), (i % 96) / 96, 0], colour: '#94d2bd', size: i % 8 ? 0.008 : 0.016, strength: 0.9 }),
  move: `${ATOM} vec3 move(vec3 p) { float a = p.y * 6.2832, r = ringOf(p.x) + 0.012; return vec3(cos(a) * r, 0.0, sin(a) * r); }`,
});
const LIGHT_IN = threads({
  count: 12, points: 180, width: 0.0075, strength: 2.4, colour: '#3aa0ff',
  helpers: PACKET + ATOM,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float t = at_(), leaves = step(6.0, id), part = mod(id, 6.0) / 6.0, u = (s - 0.5) * 0.5;
      float in_ = smoothstep(0.0, 0.1, t) * smoothstep(1.12, 0.98, t), out_ = smoothstep(4.25, 4.35, t) * smoothstep(5.9, 5.4, t);
      vTint.rgb = mix(hue(0.7), vec3(1.0), part < 0.1 ? 0.3 : 0.0);
      vTint.a = (leaves > 0.5 ? out_ : in_) * (part < 0.1 ? 1.0 : 0.3) * smoothstep(0.03, 0.4, body_(u, 0.25));
      vec3 q = packet(u, 0.25, 95.0, 0.12 * (1.0 - part * 0.8), 0.0);
      vec3 centre = leaves > 0.5 ? vec3(0.1 + (t - 4.25) * 0.85, -0.28, 0.2) : vec3(-1.15 + t * 0.95, 0.2, 0.2);
      return centre + q;
    }`,
});
const CENTRE = specks({
  count: 1, solid: true, shine: 0.7, make: () => ({ at: [0, 0, 0], colour: '#bb3e03', size: 0.13 }),
  skin: 'vec3 skin(vec3 n, float seed, vec3 colour) { return colour * (0.6 + 0.8 * fbm(n * 3.0 + time * 0.2)) + vec3(1.0, 0.55, 0.2) * pow(n.z, 6.0) * 0.8; }',
});
const FLASH = volume({
  radius: 0.95, steps: 26,
  look: `${ATOM} vec4 look(vec3 p) {
    float t = at_(), r = length(p); vec4 n = soft(p * 0.6 + time * 0.01), m = fine(p * 0.6);
    float hop = exp(-pow((t - 1.1) * 6.0, 2.0)) + exp(-pow((t - 4.28) * 6.0, 2.0));
    float here = exp(-r * 4.0) * (0.3 + n.r * m.g * 2.4) * smoothstep(1.0, 0.6, r);
    return vec4((vec3(0.9, 0.36, 0.10) * 0.35 + vec3(0.25, 0.65, 1.0) * hop * 1.4) * here, 0.0);
  }`,
});

const scenes: Scenes = {
  drops: { Thing: Lamp, radius: 1, room: 0.94, from: [-0.34, 0.24, 0.9] },
  energy: { Thing: together(PHOTON, ELECTRON, HIT), radius: 1, room: 1.1, middle: [0.15, 0], from: [-0.3, 0.26, 0.92] },
  ladder: { Thing: together(FLASH, RINGS, MARKS, CENTRE, LIGHT_IN), radius: 1, room: 0.82, from: [0, 0, 1] },
  laser: { Thing: Laser, radius: 1, room: 1.04, middle: [0, -0.05], from: [0.36, 0.3, 0.88] },
};

export default scenes;
