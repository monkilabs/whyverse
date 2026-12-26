import type { Scenes } from '@stage';
import { beside, card, held, planet, star, threads, together, volume } from '@stage/things';
import { Prism, RAINBOW } from './scene/Prism';
import { Webb } from './scene/Webb';

/** A band of colours around a star, with the dark lines of one element. Each press puts another element in. */
const BAND = card({
  size: 1.12, solid: true,
  paint: /* glsl */ `
    ${RAINBOW}
    float line_(float nm, float at, float wide) { return smoothstep(wide, wide * 0.35, abs(nm - at)); }
    vec4 paint(vec2 p) {
      p = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p;
      float r = length(p), a = atan(p.x, -p.y) / 6.2832 + 0.5;
      float band = smoothstep(0.56, 0.575, r) * smoothstep(0.93, 0.915, r);
      float x = (a - 0.04) / 0.92, nm = 390.0 + x * 320.0;
      float which = mod(pokes, 4.0), dark = 0.0;
      // Real wavelengths, in nanometres: hydrogen, helium, sodium with mercury's green, neon.
      if (which < 0.5) dark = line_(nm, 656.3, 2.6) + line_(nm, 486.1, 2.4) + line_(nm, 434.0, 2.2) + line_(nm, 410.2, 2.0);
      else if (which < 1.5) dark = line_(nm, 667.8, 2.2) + line_(nm, 587.6, 2.6) + line_(nm, 501.6, 2.2) + line_(nm, 492.2, 1.8) + line_(nm, 471.3, 1.7) + line_(nm, 447.1, 2.3) + line_(nm, 402.6, 1.8);
      else if (which < 2.5) dark = line_(nm, 589.0, 1.6) + line_(nm, 595.0, 1.6) + line_(nm, 568.8, 1.6) + line_(nm, 615.4, 1.4) + line_(nm, 498.3, 1.4);
      else for (int i = 0; i < 16; i++) { float k = float(i); dark += line_(nm, 585.0 + k * 7.6 + 3.0 * sin(k * 2.1), 1.3); }
      float fresh = smoothstep(0.0, 0.5, poked);
      vec3 c = rainbow(x) * (1.0 - clamp(dark, 0.0, 1.0) * 0.97 * fresh) * step(0.0, x) * step(x, 1.0);
      c *= 0.80 + 0.24 * noise(vec3(a * 190.0, 3.0, time * 0.2)) + 0.10 * noise(vec3(a * 700.0, 7.0, 1.0));
      c *= 0.75 + 0.35 * smoothstep(0.58, 0.70, r) * smoothstep(0.92, 0.80, r);
      // A scale outside: a mark for every ten nanometres, a long one for every fifty.
      float ten = abs(fract(nm / 10.0 + 0.5) - 0.5) * 10.0, fifty = abs(fract(nm / 50.0 + 0.5) - 0.5) * 50.0;
      float marks = smoothstep(0.7, 0.35, ten) * smoothstep(0.004, 0.0, abs(r - 0.947) - 0.006) + smoothstep(0.9, 0.5, fifty) * smoothstep(0.004, 0.0, abs(r - 0.957) - 0.016);
      vec3 ink = vec3(0.45, 0.72, 0.66);
      float on = step(0.0, x) * step(x, 1.0);
      return vec4(mix(ink, c, band), max(band, clamp(marks, 0.0, 1.0) * 0.8) * on);
    }`,
});

/** One wave of light on its way to us. The dial stretches it, and its colour goes from blue to red. */
const WAVE = threads({
  count: 2 * 22, points: 420, width: 0.0052, strength: 2.1, colour: '#ffffff',
  helpers: RAINBOW,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float wide_ = mix(1.0, 2.6, dial), x = (s * 2.0 - 1.0) * 1.35, k = floor(id / 2.0) / 22.0;
      bool other = mod(id, 2.0) > 0.5;
      vTint.rgb = mix(rainbow(0.14 + dial * 0.86), vec3(1.0), k < 0.04 && !other ? 0.35 : 0.0);
      // The electric field stands, the magnetic one lies. Fine lines fill the space between them and the axis.
      float y = sin((x + 1.0) * 17.0 / wide_ - time * 3.2) * 0.30 * (1.0 - k * 0.97) * (other ? 0.62 : 1.0);
      vTint.a = (k < 0.04 ? 1.0 : 0.16) * (other ? 0.5 : 1.0) * smoothstep(1.32, 0.8, abs(x)); wide = k < 0.04 ? 1.5 : 0.55;
      return other ? vec3(x, 0.0, y) : vec3(x, y, 0.0);
    }`,
});
/** The space it travels through: a tunnel of rings, and they move apart too. */
const TUNNEL = threads({
  count: 40, points: 120, width: 0.0034, strength: 1.1, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = s * 6.2832;
      if (id < 28.0) {
        float x = (id - 13.5) * 0.11 * mix(1.0, 2.6, dial);
        vTint.a = 0.5 * smoothstep(1.3, 0.7, abs(x));
        return vec3(x, cos(a) * 0.52, sin(a) * 0.52);
      }
      float b = (id - 28.0) / 12.0 * 6.2832, x = (s * 2.0 - 1.0) * 1.3;
      vTint.a = 0.22 * smoothstep(1.3, 0.7, abs(x));
      return vec3(x, cos(b) * 0.52, sin(b) * 0.52);
    }`,
});

/** A flash leaves the star, and only later it reaches the Earth. */
const NEWS = volume({
  radius: 2.7, steps: 60, at: [-0.78, 0.26, 0],
  look: /* glsl */ `
    vec4 look(vec3 p) {
      if (poked > 9.0) return vec4(0.0);
      float r = length(p) * 2.7, front = 0.30 + poked * 0.32, m = fine(p * 1.6).g;
      float shell = exp(-pow((r - front) * mix(16.0, 9.0, smoothstep(0.0, 6.0, poked)), 2.0));
      return vec4(vec3(1.0, 0.58, 0.24) * shell * (0.4 + 1.2 * m) * 1.9 / (0.5 + front * front) * smoothstep(9.0, 6.0, poked), 0.0);
    }`,
});
/** The moment when the news arrives. */
const ARRIVAL = threads({
  count: 3, points: 110, width: 0.005, strength: 2, colour: '#ee9b00',
  path: 'vec3 path(float s, float id) { float t = poked - 4.6 - id * 0.22, a = s * 6.2832; vTint.a = step(0.0, t) * step(t, 1.6) * (1.0 - t / 1.6); return vec3(cos(a), sin(a), 0.0) * (0.28 + max(t, 0.0) * 0.3) + vec3(0.85, -0.3, 0.2); }',
});

const scenes: Scenes = {
  prism: { Thing: together(Prism), radius: 1, room: 1.17, middle: [0.05, 0], from: [-0.12, 0.34, 0.94] },
  lines: {
    Thing: together(BAND, star({ radius: 0.3, colours: ['#7a2a02', '#ffb24a', '#fff0c4'], glow: ['#ffcf8a', '#ffe9cf'], reach: 1.7, activity: 0.3 })),
    radius: 1, room: 1, from: [0, 0, 1],
  },
  shift: { Thing: together(TUNNEL, WAVE), radius: 1, room: 1.04, middle: [-0.15, 0], from: [-0.42, 0.26, 0.87] },
  mirror: { Thing: Webb, radius: 1, room: 0.9, from: [0.42, 0.24, 0.9] },
  past: {
    Thing: beside(
      star({ radius: 0.34, at: [-0.78, 0.26, 0], colours: ['#5a1000', '#ff6a2a', '#ffd0a0'], glow: ['#ff8a4a', '#ffc0a0'], reach: 2.6, bubbles: 2.6, activity: 0.6 }),
      planet({ map: 'earth', home: true, relief: 2.4, radius: 0.24, at: [0.85, -0.3, 0.2], tilt: 23, start: -2.6, air: { colour: '#5aa9ff', amount: 1 }, light: [-0.95, 0.35, 0.35] }),
      held(NEWS), held(ARRIVAL),
    ),
    radius: 1, room: 1.12, middle: [-0.13, 0.17], from: [0, 0.08, 1],
  },
};

export default scenes;
