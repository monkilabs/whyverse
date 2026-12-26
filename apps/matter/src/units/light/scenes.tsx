import type { Backdrop, Scenes } from '@stage';
import { card, specks, threads, together } from '@stage/things';
import { Diode } from './scene/Diode';
import { Fibre } from './scene/Fibre';
import { Lamps } from './scene/Lamps';
import { Sensor } from './scene/Sensor';

export const backdrop: Backdrop = 'motes';

const ON = 'float on_() { return poked < 6.0 ? smoothstep(0.0, 0.4, poked) * smoothstep(6.0, 4.5, poked) : 0.0; }';
/** Electrons above, empty places below. Where one drops into the other, a flash leaves. */
const DROP = specks({
  count: 340, noise: true,
  make: (random, i) => ({ at: [random() * 2 - 1, i / 340, random() * 2 - 1], colour: '#5fb4ff', size: 0.055, strength: 1.3 }),
  move: `${ON} vec3 move(vec3 p) {
    float rate = 0.30 + 0.5 * on_(), t = fract(p.y * 7.0 + time * rate * (0.4 + seed * 0.3)), wait_ = step(0.25 + 0.6 * on_(), seed);
    vec3 jig = (vec3(noise(p * 20.0 + time), noise(p * 20.0 + 9.0 + time), noise(p * 20.0 + 21.0 - time)) - 0.5) * 0.10;
    float y = 0.22 + 0.20 * fract(p.y * 13.0);
    if (wait_ < 0.5) { y = mix(y, -0.10, smoothstep(0.35, 0.62, t)); vTint.a *= smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.60, 0.72, t)); }
    return vec3(p.x * 0.72, y, p.z * 0.34) + jig;
  }`,
});
const HOLES = specks({
  count: 150, noise: true,
  make: (random) => ({ at: [random() * 2 - 1, random(), random() * 2 - 1], colour: '#ff9a78', size: 0.062, strength: 0.9 }),
  paint: 'vec4 paint(vec2 p, float seed, vec3 colour) { float r = length(p); return vec4(colour, exp(-pow((r - 0.6) * 8.0, 2.0))); }',
  move: 'vec3 move(vec3 p) { return vec3(p.x * 0.72, -0.12 - p.y * 0.30, p.z * 0.34) + (vec3(noise(p * 20.0 + time), noise(p * 20.0 + 9.0 + time), noise(p * 20.0 + 21.0 - time)) - 0.5) * 0.08; }',
});
/** Each flash as a short train of waves that flies away. */
const PHOTONS = threads({
  count: 96, points: 60, width: 0.0075, strength: 2.4, colour: '#6fd0ff', helpers: ON,
  path: `vec3 path(float s, float id) {
    float on = on_(), t = fract(luck.x * 9.0 + time * (0.16 + 0.10 * luck.y)), gone = t * 1.5;
    float turn = luck.z * 6.2832, flat_ = 0.30 + 0.5 * luck.w; vec3 way = normalize(vec3(cos(turn) * flat_ * 1.3, 0.9, sin(turn) * flat_));
    vec3 side = normalize(cross(way, vec3(0.0, 0.0, 1.0)));
    vec3 from = vec3((luck.y * 2.0 - 1.0) * 0.62, 0.03, (luck.w * 2.0 - 1.0) * 0.28);
    float bell_ = exp(-pow((s - 0.5) * 4.2, 2.0));
    vTint.a = bell_ * smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.55, t) * mix(step(luck.x, 0.22), 1.0, on);
    return from + way * (gone + (s - 0.5) * 0.26) + side * sin(s * 26.0 - time * 14.0) * 0.035 * bell_;
  }`,
});
const SHINE = card({ size: 1.3, at: [0, 0.05, 0], paint: `${ON} vec4 paint(vec2 p) { float r = length(p * vec2(0.8, 1.3)); return vec4(vec3(0.25, 0.65, 1.0) * exp(-r * 3.2) * (0.12 + 0.55 * on_()) * smoothstep(1.0, 0.6, length(p)), 1.0); }` });

const scenes: Scenes = {
  led: { Thing: together(Diode, HOLES, DROP, PHOTONS, SHINE), radius: 1, room: 0.99, middle: [-0.09, 0.26], from: [0.25, 0.22, 1] },
  white: { Thing: Lamps, radius: 1, room: 0.98, middle: [-0.12, 0.09], from: [0.12, 0.1, 1] },
  eye: { Thing: Sensor, radius: 1, room: 1.06, from: [0.3, 0.42, 1] },
  fibre: { Thing: Fibre, radius: 1, room: 1.45, from: [0.12, 0.2, 1] },
};

export default scenes;
