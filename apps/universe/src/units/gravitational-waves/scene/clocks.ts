import { beside, held, planet, sheet, specks, threads, together } from '@stage/things';
import type { Vec3 } from '@stage';

/** Dead stars all around us, near and far, a little above the plane. */
const STARS: Vec3[] = Array.from({ length: 11 }, (_, i) => {
  const [turn, out] = [i * 2.39996 + 0.7, 0.66 + 0.36 * ((i * 0.618) % 1)];
  return [Math.cos(turn) * out, 0.05 + 0.2 * ((i * 0.37) % 1), Math.sin(turn) * out];
});
const EARTH: Vec3 = [0, 0.09, 0];

/** The wave lasts nine seconds. It stretches space along one direction while it squeezes it across, and then the other way round. */
const WAVE = /* glsl */ `
  float strong() { return smoothstep(0.0, 1.4, poked) * smoothstep(9.0, 7.4, poked); }
  float pull(vec3 p) { return cos(2.0 * atan(p.z, p.x) + 0.5) * strong() * sin(poked * 1.5); }
  vec3 star_(float id) { vec3 p = vec3(0.0); ${STARS.map((at, i) => `if (id == ${i}.0) p = vec3(${at.map((n) => n.toFixed(4)).join(', ')});`).join(' ')} return p; }
  vec3 moved(vec3 p) { return vec3(p.xz * (1.0 + 0.17 * pull(p)), p.y).xzy; }
  const vec3 EARTH = vec3(${EARTH.map((n) => n.toFixed(3)).join(', ')});
  /* Flashes in a second. Real ones do it hundreds of times. */
  const float BEAT = 0.8;
  /* On time is mint, late is red, early is blue. */
  vec3 timely(float late) { return mix(vec3(0.62, 0.95, 0.85), late > 0.0 ? vec3(1.0, 0.36, 0.16) : vec3(0.22, 0.55, 1.0), clamp(abs(late) * 2.6, 0.0, 1.0)); }
`;

const SPACE = sheet({
  size: 1.2, colours: ['#010f15', '#031f27', '#2f6f70'], high: 0.13, lines: 22, glow: 0.05,
  rise: `${WAVE} float rise(vec2 p) { return -0.12 + strong() * 0.085 * sin(p.x * 2.6 + p.y * 1.4 - poked * 1.5) + 0.006 * sin(p.x * 5.0 + time * 0.5) * cos(p.y * 4.0 - time * 0.4); }`,
});

/** The way from each star to us, with its flashes on it: evenly spaced, until the wave comes. */
const FLASHES = threads({
  count: STARS.length, points: 260, width: 0.026, strength: 2.1, helpers: WAVE,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      vec3 at = star_(id), from = moved(at);
      float late = pull(at), far_ = length(at - EARTH);
      float flash = pow(0.5 + 0.5 * cos(6.2832 * (s * far_ * 5.0 - time * BEAT + late * 0.42 * s)), 26.0);
      vTint.rgb = mix(vec3(0.32, 0.62, 0.64), timely(late * s), 0.35 + 0.65 * flash);
      vTint.a = (0.3 + 0.9 * flash) * smoothstep(0.0, 0.06, s) * smoothstep(0.985, 0.9, s);
      wide = 0.16 + 0.84 * flash;
      return mix(from, EARTH, s);
    }`,
});

/** Two beams from each star. One flash leaves for us whenever a beam sweeps over Earth. */
const BEAMS = threads({
  count: STARS.length * 2 * 9, points: 14, width: 0.005, strength: 1.5, colour: '#bfeaf0', helpers: WAVE,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float which = mod(id, ${STARS.length}.0), side = mod(floor(id / ${STARS.length}.0), 2.0) * 2.0 - 1.0;
      vec3 at = moved(star_(which)), to = normalize(EARTH - at), across = normalize(cross(to, vec3(0.25, 1.0, 0.1)));
      float turn = 6.2832 * BEAT * time;
      vec3 way = to * cos(turn) + across * sin(turn), beside_ = normalize(cross(way, vec3(0.0, 1.0, 0.01))), up = cross(way, beside_);
      float a = luck.x * 6.2832, r = s * 0.028 * sqrt(luck.y);
      vTint.a = pow(1.0 - s, 1.2) * 0.75;
      return at + side * way * (0.025 + s * 0.17) + beside_ * cos(a) * r + up * sin(a) * r;
    }`,
});
const BODIES = specks({
  count: STARS.length * 2,
  make: (_, i) => ({ at: STARS[Math.floor(i / 2)] ?? EARTH, colour: i % 2 ? '#7fd6e4' : '#ffffff', size: i % 2 ? 0.2 : 0.075, strength: i % 2 ? 0.45 : 2.4 }),
  move: `${WAVE} vec3 move(vec3 p) { return moved(p); }`,
});

/** Earth in the middle of its clocks. */
export const clocks = together(
  SPACE, FLASHES, BEAMS, BODIES,
  held(beside(planet({ map: 'earth', home: true, relief: 2.4, radius: 0.15, at: EARTH, tilt: 23, spin: 1.2, start: -2.6, air: { colour: '#5aa9ff', amount: 1 }, light: [-0.75, 0.4, 0.55] }))),
);
