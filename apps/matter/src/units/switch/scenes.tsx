import type { Backdrop, Scenes, Vec3 } from '@stage';
import { bell, card, specks, threads, together } from '@stage/things';
import { City } from './scene/City';
import { FirstOne } from './scene/FirstOne';
import { Tap } from './scene/Tap';

export const backdrop: Backdrop = 'motes';

/** The crystal of silicon: each atom has four neighbours. */
const A = 0.42;
const ATOMS: Vec3[] = [];
for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++)
  for (const [i, j, k] of [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0], [0.25, 0.25, 0.25], [0.25, 0.75, 0.75], [0.75, 0.25, 0.75], [0.75, 0.75, 0.25]] as const) {
    const at: Vec3 = [(x + i - 0.25) * A, (y + j - 0.25) * A, (z + k - 0.25) * A];
    if (Math.hypot(...at) < 0.86) ATOMS.push(at);
  }
const LINKS: [Vec3, Vec3][] = [];
ATOMS.forEach((one, i) => ATOMS.slice(i + 1).forEach((two) => { if (Math.hypot(one[0] - two[0], one[1] - two[1], one[2] - two[2]) < A * 0.44) LINKS.push([one, two]); }));
/** The atom that somebody swaps: the one that is closest to us. */
const GUEST = ATOMS.reduce((best, at) => (at[2] - Math.hypot(at[0], at[1]) * 1.2 > best[2] - Math.hypot(best[0], best[1]) * 1.2 ? at : best), [0, 0, -9] as Vec3);
const G = GUEST.map((v) => v.toFixed(3)).join(', ');
const IN = 'float in_() { return poked < 7.0 ? smoothstep(0.0, 0.5, poked) * smoothstep(7.0, 6.2, poked) : 0.0; }';
const SILICON = specks({
  count: ATOMS.length, solid: true, shine: 1, noise: true, make: (_, i) => ({ at: ATOMS[i] ?? [0, 0, 0], colour: '#6f8f98', size: 0.108 }),
  move: `${IN} vec3 move(vec3 p) {
    float me = step(length(p - vec3(${G})), 0.01);
    vTint.rgb = mix(vTint.rgb, vec3(0.95, 0.26, 0.12), me * in_()); grow = 1.0 + me * in_() * 0.35;
    vShade = 0.45 + 0.65 * smoothstep(-0.8, 0.8, p.z);
    return p + 0.004 * vec3(sin(time * 7.0 + seed * 60.0), sin(time * 6.0 + seed * 90.0), cos(time * 8.0 + seed * 70.0));
  }`,
});
const BONDS = specks({
  count: LINKS.length * 9, solid: true, shine: 0.6,
  make: (_, i) => { const [one, two] = LINKS[Math.floor(i / 9)] ?? [[0, 0, 0], [0, 0, 0]]; const s = 0.24 + ((i % 9) / 8) * 0.52; return { at: [0, 1, 2].map((k) => one[k]! + (two[k]! - one[k]!) * s) as Vec3, colour: '#2d6d78', size: 0.034 }; },
  move: 'vec3 move(vec3 p) { vShade = 0.45 + 0.65 * smoothstep(-0.8, 0.8, p.z); return p; }',
});
/** Pairs of electrons in every bond, and the one that has no bond. */
const PAIRS = specks({
  count: LINKS.length * 2,
  make: (_, i) => { const [one, two] = LINKS[Math.floor(i / 2)] ?? [[0, 0, 0], [0, 0, 0]]; return { at: [0, 1, 2].map((k) => (one[k]! + two[k]!) / 2) as Vec3, colour: '#8fd0ff', size: 0.05, strength: 0.7 }; },
  move: 'vec3 move(vec3 p) { float a = time * (1.6 + seed) + seed * 60.0; vTint.a *= 0.5 + 0.5 * smoothstep(-0.8, 0.8, p.z); return p + 0.032 * vec3(cos(a), sin(a * 1.3), sin(a)); }',
});
const STRAY = specks({
  count: 3, noise: true, make: (_, i) => ({ at: [i, 0, 0], colour: ['#ffffff', '#8fd0ff', '#4aa3ff'][i] ?? '#fff', size: [0.05, 0.14, 0.36][i] ?? 0.1, strength: [6, 1.6, 0.5][i] ?? 1 }),
  move: `${IN} vec3 move(vec3 p) {
    float t = poked < 7.0 ? max(0.0, poked - 0.4) : 0.0; vTint.a *= in_();
    vec3 roam = vec3(noise(vec3(t * 0.55, 1.0, 5.0)), noise(vec3(9.0, t * 0.55, 3.0)), noise(vec3(4.0, 7.0, t * 0.55))) - vec3(noise(vec3(0.0, 1.0, 5.0)), noise(vec3(9.0, 0.0, 3.0)), noise(vec3(4.0, 7.0, 0.0)));
    return vec3(${G}) + vec3(0.09, 0.06, 0.09) + roam * vec3(1.15, 1.15, 0.5) * smoothstep(0.0, 1.5, t);
  }`,
});
const TRAIL = threads({
  count: 1, points: 90, width: 0.009, strength: 1.8, colour: '#8fd0ff', helpers: IN,
  path: `vec3 path(float s, float id) {
    float t = poked < 7.0 ? max(0.0, poked - 0.4 - (1.0 - s) * 1.6) : 0.0; vTint.a = in_() * s * s * step(0.001, t);
    vec3 roam = vec3(noise(vec3(t * 0.55, 1.0, 5.0)), noise(vec3(9.0, t * 0.55, 3.0)), noise(vec3(4.0, 7.0, t * 0.55))) - vec3(noise(vec3(0.0, 1.0, 5.0)), noise(vec3(9.0, 0.0, 3.0)), noise(vec3(4.0, 7.0, 0.0)));
    return vec3(${G}) + vec3(0.09, 0.06, 0.09) + roam * vec3(1.15, 1.15, 0.5) * smoothstep(0.0, 1.5, t);
  }`,
});

/** A weak signal goes in on the left, a strong one comes out on the right. */
const SIGNAL = threads({
  count: 22, points: 160, width: 0.0055, strength: 1.8, at: [0, 0.18, 0.2],
  colour: (_, id) => (id < 11 ? '#9fd0ff' : '#ffd9a0'),
  path: `vec3 path(float s, float id) {
    bool out_ = id > 10.5; float lane = (mod(id, 11.0) - 5.0) / 5.0, t = poked < 7.0 ? poked : -9.0;
    float x = out_ ? 0.16 + s * 1.0 : -1.16 + s * 1.0;
    float front = out_ ? 0.16 + (t - 1.0) * 0.7 : -1.16 + t * 0.555;
    float body = smoothstep(front + 0.02, front - 0.12, x) * smoothstep(front - 1.5, front - 1.1, x);
    float high = out_ ? 0.30 : 0.028;
    float y = high * sin(x * 30.0 - t * 9.0) * sin((x + 1.16) * 1.35) * (1.0 - abs(lane) * 0.7);
    vTint.a = body * (1.0 - abs(lane) * 0.8) * smoothstep(0.0, 0.06, s) * smoothstep(1.0, 0.85, s) * smoothstep(7.0, 5.0, t);
    return vec3(x, y, lane * 0.03);
  }`,
});
const SPARK = card({ size: 0.32, at: [0, 0.03, 0.16], front: true, paint: 'vec4 paint(vec2 p) { float r = length(p), t = poked < 7.0 ? smoothstep(0.8, 1.1, poked) * smoothstep(6.0, 3.5, poked) : 0.0; return vec4(vec3(1.0, 0.86, 0.6) * (exp(-r * r * 90.0) * 1.6 + exp(-r * 6.0) * 0.5) * t * (0.8 + 0.2 * sin(time * 30.0)) * smoothstep(1.0, 0.7, r), 1.0); }' });
const DUST = specks({ count: 60, make: (random) => ({ at: [bell(random) * 0.8, bell(random) * 0.5, bell(random) * 0.5], colour: '#94d2bd', size: 0.008, strength: 0.4 }) });

const scenes: Scenes = {
  between: { Thing: together(SILICON, BONDS, PAIRS, TRAIL, STRAY), radius: 1, room: 0.86, from: [0.18, 0.12, 1] },
  gate: { Thing: Tap, radius: 1, room: 1, middle: [-0.04, -0.11], from: [0.25, 0.3, 1] },
  chip: { Thing: City, radius: 1, room: 0.97, middle: [-0.14, -0.1], from: [0.5, 0.52, 0.8] },
  first: { Thing: together(FirstOne, SIGNAL, SPARK, DUST), radius: 1, room: 0.98, middle: [-0.07, 0.29], from: [0.18, 0.2, 1] },
};

export default scenes;
