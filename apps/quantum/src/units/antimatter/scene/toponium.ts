import { card, specks, threads, together } from '@stage/things';
import type { Vec3 } from '@stage';

/**
 * Two protons crash, and out come a top quark and its twin. The dial is the energy: with barely enough of it the two are slow,
 * circle each other and hold on. With plenty they fly straight apart. Either way both fall apart after the same short time.
 */
const LIVE = 3.3;
const CRASH = /* glsl */ `
  /* Seconds since the crash, over and over. A scene that stands still shows the two while they hold on. */
  float since() { return mod(time - 8.3, 7.2) - 0.7; }
  float lived() { return clamp(since(), 0.0, ${LIVE}); }
  float over() { return max(0.0, since() - ${LIVE}); }
  float calm() { return 1.0 - smoothstep(0.0, 0.62, dial); }
  float away() { return mix(0.10 * lived() * (1.0 + 0.6 * dial), 0.33 * (1.0 - exp(-lived() * 2.4)), calm()); }
  /* Where the one with side 1 is. The other is always just opposite. */
  vec3 spot(float side) { float a = -0.6 + calm() * lived() * 2.1; return vec3(cos(a), 0.22 * sin(a + 0.6), sin(a)) * away() * side; }
  float alive() { return smoothstep(0.0, 0.12, since()) * (1.0 - smoothstep(0.0, 0.08, over())); }
`;
const SKIN = 'vec3 skin(vec3 n, float seed, vec3 colour) { float rough = fbm(n * 4.0 + seed * 40.0); return colour * (0.62 + 0.7 * rough); }';

export const toponium = (matter: string, anti: string) => {
  const colour = (i: number) => (i % 2 ? anti : matter);
  const at = (i: number): Vec3 => [i % 2 ? -1 : 1, 0, 0];
  const BALLS = specks({
    count: 2, solid: true, shine: 0.9, skin: SKIN,
    make: (_, i) => ({ at: at(i), colour: colour(i), size: 0.26 }),
    move: `${CRASH} vec3 move(vec3 p) { grow = alive(); vTint.a *= alive(); return spot(p.x); }`,
  });
  const HALOS = specks({
    count: 2, make: (_, i) => ({ at: at(i), colour: colour(i), size: 0.72, strength: 0.45 }),
    move: `${CRASH} vec3 move(vec3 p) { vTint.a *= alive(); return spot(p.x); }`,
  });

  /** The strong force: strings from one to the other. They fade as the two get too far apart. */
  const TIE = threads({
    count: 64, points: 60, width: 0.0046, strength: 1.8, helpers: CRASH,
    colour: (random) => (random() < 0.5 ? '#e9d8a6' : random() < 0.6 ? '#ee7a3a' : '#94d2bd'),
    path: /* glsl */ `
      vec3 path(float s, float id) {
        float u = s * 2.0 - 1.0, room = 1.0 - u * u, a = luck.x * 6.2832 + time * (luck.y - 0.5) * 1.6;
        vec3 along = spot(1.0), side = normalize(vec3(-along.z, 0.0, along.x) + 1e-5), up = normalize(cross(along, side) + 1e-5);
        float far_ = length(along), wide_ = room * (0.015 + 0.13 * luck.z);
        a += u * 1.4;
        float run = fract(s * 1.2 - time * 0.5 * (mod(id, 2.0) * 2.0 - 1.0) + luck.w);
        vTint.a = (0.22 + 0.9 * pow(1.0 - abs(run * 2.0 - 1.0), 5.0)) * alive() * smoothstep(0.52, 0.34, far_ + 0.25 * dial) * smoothstep(0.0, 0.1, room);
        return along * u + (side * cos(a) + up * sin(a)) * wide_;
      }`,
  });

  /** What each leaves behind: two narrow sprays of lighter particles. */
  const SPRAYS = threads({
    count: 4 * 34, points: 26, width: 0.0052, strength: 1.9, helpers: CRASH,
    colour: (random, id) => (random() < 0.3 ? '#ffffff' : id % 2 ? '#ff9484' : '#9fd0ff'),
    path: /* glsl */ `
      vec3 path(float s, float id) {
        float side = 1.0 - 2.0 * mod(id, 2.0), which = mod(floor(id / 2.0), 2.0) * 2.0 - 1.0;
        vec3 from_ = spot(side), out_ = normalize(from_ + 1e-5), across = normalize(vec3(-out_.z, 0.55 * side, out_.x));
        vec3 axis = normalize(out_ * 0.75 + across * which * 0.95);
        vec3 lift = normalize(cross(axis, across) + 1e-4), flat_ = cross(axis, lift);
        float a = luck.x * 6.2832, open_ = 0.30 * sqrt(luck.y);
        vec3 way = normalize(axis + (lift * cos(a) + flat_ * sin(a)) * open_);
        float reach = (0.34 + 0.32 * luck.z) * (1.0 - 0.25 * dial) * (1.0 - exp(-over() * 1.9)), r = reach * s;
        vec3 bent = cross(way, vec3(0.0, 0.0, 1.0)) * (luck.w - 0.5) * 0.35 * r * r;
        vTint.a = step(0.001, over()) * smoothstep(0.0, 0.25, s) * (0.25 + 0.75 * pow(s, 2.5)) * smoothstep(2.9, 1.5, over());
        return from_ + way * r + bent;
      }`,
  });
  const ENDS = specks({
    count: 2, make: (_, i) => ({ at: at(i), colour: '#f4fbff', size: 0.62, strength: 1.7 }),
    move: `${CRASH} vec3 move(vec3 p) { float t = over(); vTint.a *= step(0.001, t) * exp(-t * 3.4); grow = 0.6 + t; return spot(p.x); }`,
  });

  /** The protons on their way in, one from each side with its trail, and the flash where they meet. */
  const PROTONS = specks({
    count: 2, make: (_, i) => ({ at: at(i), colour: '#ffe6b8', size: 0.2, strength: 2.2 }),
    move: `${CRASH} vec3 move(vec3 p) { float t = since(); vTint.a *= step(t, 0.0) * smoothstep(-0.7, -0.5, t); return vec3(0.96, 0.10, 0.25) * p.x * -t * 1.45; }`,
  });
  const TRAILS = threads({
    count: 2 * 22, points: 30, width: 0.0042, strength: 1.3, colour: '#e9d8a6', helpers: CRASH,
    path: /* glsl */ `
      vec3 path(float s, float id) {
        float side = mod(id, 2.0) * 2.0 - 1.0, t = since(), a = luck.x * 6.2832, r = 0.03 * sqrt(luck.y);
        float x = max(0.0, -t) * 1.45 + s * (0.12 + 0.4 * luck.z);
        vTint.a = step(t, 0.0) * smoothstep(-0.7, -0.5, t) * smoothstep(0.0, 0.1, s) * (1.0 - s) * (0.3 + 0.7 * luck.w) * smoothstep(1.2, 0.8, x);
        return vec3(0.96, 0.10, 0.25) * side * x + vec3(0.0, cos(a), sin(a)) * r;
      }`,
  });
  /** Everything else that a crash throws out, thin and quickly gone. */
  const DEBRIS = threads({
    count: 90, points: 40, width: 0.0032, strength: 0.9, colour: '#8fb9bd', helpers: CRASH,
    path: /* glsl */ `
      vec3 path(float s, float id) {
        float t = max(0.0, since()), up = luck.x * 2.0 - 1.0, a = luck.y * 6.2832, flat_ = sqrt(1.0 - up * up);
        float r = s * min(1.2, t * 1.5) * (0.7 + 0.3 * luck.w), turn = a + (luck.z - 0.5) * 2.4 * r;
        vTint.a = 0.5 * s * smoothstep(2.4, 0.3, t) * step(0.001, since()) * smoothstep(1.15, 0.85, r);
        return vec3(cos(turn) * flat_, up, sin(turn) * flat_) * r;
      }`,
  });
  const FLASH = card({
    size: 0.7, front: true,
    paint: `${CRASH} vec4 paint(vec2 p) { float t = since(); if (t < 0.0) return vec4(0.0); float r = length(p); return vec4(vec3(1.0, 0.95, 0.85) * (exp(-r * r * 70.0) * 2.6 + exp(-r * 6.0) * 0.7) * exp(-t * 3.2) * smoothstep(1.0, 0.6, r), 1.0); }`,
  });
  return together(DEBRIS, TRAILS, PROTONS, HALOS, TIE, BALLS, SPRAYS, ENDS, FLASH);
};
