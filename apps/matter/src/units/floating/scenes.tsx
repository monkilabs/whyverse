import type { Backdrop, Scenes, Vec3 } from '@stage';
import { bell, pick, specks, threads, together } from '@stage/things';
import { Levitation, Race, Ring } from './scene/Magnets';

export const backdrop: Backdrop = 'motes';

/** The current in the ring. Warm, the electrons bump into everything and lose their way. Cold, they all run as one. */
const CURRENT = threads({
  count: 150, points: 80, width: 0.0085, strength: 2.0, colour: (random) => pick(random, ['#8fd8ff', '#cfeeff', '#5fb4ff']),
  path: `vec3 path(float s, float id) {
    float cold = smoothstep(0.55, 0.72, dial), warm = 1.0 - cold;
    float a = luck.x * 6.2832 + s * (0.35 + 1.5 * cold) + time * (0.12 + 0.75 * cold), turn = luck.y * 6.2832, r = 0.105 * sqrt(luck.z);
    float jump = floor(s * 9.0 + time * 1.5 * luck.w + luck.x * 20.0);
    vec3 hit = (vec3(hash(vec3(jump, id, 1.0)), hash(vec3(jump, id, 2.0)), hash(vec3(jump, id, 3.0))) - 0.5) * 0.12 * warm;
    vTint.rgb = mix(vec3(1.0, 0.42, 0.18), vTint.rgb, cold);
    vTint.a = s * s * (0.35 + 0.6 * cold) * smoothstep(0.0, 0.1, s) * smoothstep(1.0, 0.97, s);
    float big = 0.68 + cos(turn) * r;
    return vec3(cos(a) * big, sin(turn) * r, sin(a) * big) + hit;
  }`,
});

/** A pair of electrons on its way through the crystal. The atoms lean towards them. */
const N: [number, number, number] = [11, 6, 5];
const GRID: Vec3[] = [];
for (let x = 0; x < N[0]; x++) for (let y = 0; y < N[1]; y++) for (let z = 0; z < N[2]; z++) GRID.push([(x - (N[0] - 1) / 2) * 0.19, (y - (N[1] - 1) / 2) * 0.19, (z - (N[2] - 1) / 2) * 0.19]);
const PAIR = `
  float along() { return poked < 7.0 ? -1.5 + poked * 0.62 : -1.5 + mod(time * 0.34 + 1.61, 3.6); }
  vec3 lead_(float which) { float x = along() - which * 0.46; return vec3(x, 0.055 * sin(x * 4.0 + time), 0.05 * cos(x * 3.0 + time * 0.8)); }
`;
const ATOMS = specks({
  count: GRID.length, solid: true, shine: 0.85, make: (_, i) => ({ at: GRID[i] ?? [0, 0, 0], colour: '#c98a4a', size: 0.085 }),
  move: `${PAIR} vec3 move(vec3 p) {
    vec3 sum = vec3(0.0); float near_ = 0.0;
    for (int i = 0; i < 2; i++) { vec3 to = lead_(float(i)) + vec3(0.095, 0.0, 0.0) - p; float d = length(to); float pull = exp(-d * d * 26.0); sum += to * pull * 0.45; near_ += pull; }
    vTint.rgb = mix(vTint.rgb, vec3(0.55, 0.85, 1.0), min(near_, 1.0) * 0.6);
    vShade = 0.5 + 0.55 * smoothstep(-0.5, 0.5, p.z) + near_ * 0.5; vTint.a = 0.92;
    return p + sum + 0.003 * vec3(sin(time * 5.0 + seed * 60.0), sin(time * 4.0 + seed * 90.0), 0.0);
  }`,
});
const TWO = specks({
  count: 6, make: (_, i) => ({ at: [i % 2, 0, 0], colour: ['#ffffff', '#ffffff', '#8fd8ff', '#8fd8ff', '#4aa3ff', '#4aa3ff'][i] ?? '#fff', size: [0.07, 0.07, 0.20, 0.20, 0.5, 0.5][i] ?? 0.1, strength: [5, 5, 1.6, 1.6, 0.45, 0.45][i] ?? 1 }),
  move: `${PAIR} vec3 move(vec3 p) { vec3 at = lead_(p.x); vTint.a *= smoothstep(1.5, 1.15, abs(at.x)); return at; }`,
});
/** What holds them together, and the way that they leave behind. */
const BOND = threads({
  count: 14, points: 90, width: 0.006, strength: 1.5, colour: '#8fd8ff', helpers: PAIR,
  path: `vec3 path(float s, float id) {
    if (id < 8.0) { vec3 a = lead_(0.0), b = lead_(1.0); vec3 p = mix(b, a, s); float turn = id * 0.785 + time * 1.4; p.yz += vec2(cos(turn), sin(turn)) * 0.05 * sin(s * 3.14159); vTint.a = 0.75 * smoothstep(1.5, 1.1, abs(p.x)); return p; }
    float x = along() - 0.46 - (1.0 - s) * 1.0, turn = id * 1.05; vTint.a = 0.30 * s * s * smoothstep(1.5, 1.1, abs(x));
    return vec3(x, 0.055 * sin(x * 4.0 + time) + 0.02 * cos(turn), 0.05 * cos(x * 3.0 + time * 0.8) + 0.02 * sin(turn));
  }`,
});
/** Cold air that pours over the edge. */
const FOG = specks({
  count: 700, noise: true,
  make: (random) => ({ at: [random() * 6.2832, random(), random()], colour: '#cfe9ec', size: 0.26 + random() * 0.16, strength: 0.055 }),
  move: `vec3 move(vec3 p) {
    float t = fract(p.y + time * 0.05), cold = 1.0 - smoothstep(0.55, 0.95, dial), r = 0.16 + t * 0.86;
    float a = p.x + (noise(vec3(p.x * 2.0, t * 3.0, time * 0.1)) - 0.5) * 0.7; float y = -0.27 - smoothstep(0.55, 0.75, r) * (r - 0.55) * 0.75 + 0.05 * p.z;
    vTint.a *= cold * smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.55, t); grow = 0.7 + t * 0.7;
    return vec3(cos(a) * r, y, sin(a) * r);
  }`,
});
const SNOW = specks({ count: 90, make: (random) => ({ at: [bell(random) * 0.6, bell(random) * 0.4, bell(random) * 0.5], colour: '#e8f8fa', size: 0.007, strength: 0.6 }) });

const scenes: Scenes = {
  zero: { Thing: together(Ring, CURRENT), radius: 1, room: 0.86, from: [0.1, 0.62, 1] },
  pairs: { Thing: together(ATOMS, BOND, TWO), radius: 1, room: 1.09, from: [0.25, 0.24, 1] },
  float: { Thing: together(Levitation, FOG, SNOW), radius: 1, room: 0.89, middle: [0, -0.07], from: [0.2, 0.26, 1] },
  race: { Thing: Race, radius: 1, room: 1.04, middle: [0.1, 0.05], from: [0.2, 0.22, 1] },
};

export default scenes;
