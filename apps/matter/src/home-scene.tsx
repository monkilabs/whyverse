import type { Backdrop, Scenes, Vec3 } from '@stage';
import { carved, specks, threads, together } from '@stage/things';

export const backdrop: Backdrop = 'motes';

/** The shape of the crystal: six flat sides, with a point at each end. Less than 0 is inside. */
const SHAPE = /* glsl */ `
  float crystal(vec3 p) {
    vec3 q = abs(p); float side = max(q.x * 0.866 + q.z * 0.5, q.z) - 0.40;
    vec3 t = vec3(q.x * 0.866 + q.z * 0.5, q.z, p.y);
    float top = max(t.x, t.y) * 0.80 + p.y * 0.60 - 0.60, bottom = max(t.x, t.y) * 0.80 - p.y * 0.60 - 0.56;
    return max(side, max(top, bottom));
  }
  /* Where the solid crystal ends and its atoms begin. A wave runs over it when somebody presses. */
  float border(vec3 p) { float wave = poked < 6.0 ? 0.30 * sin(poked * 2.2) * exp(-poked * 0.5) : 0.0; return p.x * 0.55 - p.y * 0.62 + 0.10 * sin(p.z * 7.0 + p.y * 5.0) + 0.04 * sin(time * 0.6) + wave; }
`;
const GEM = carved({
  steps: 90, shine: 1.5, spin: 0.35, tilt: [0.10, 0, -0.30],
  shape: `${SHAPE} float shape(vec3 p) { return max(crystal(p) + 0.006 * (soft(p * vec3(1.6, 0.5, 1.6)).x - 0.5), border(p)) * 0.8; }`,
  skin: `vec3 skin(vec3 p, vec3 n) {
    vec4 a = soft(p * 0.8), b = soft(p * vec3(2.6, 0.7, 2.6) + 0.3);
    float cut = smoothstep(-0.03, 0.0, border(p));
    // Deep and clear below, milky at the foot, with veils inside.
    vec3 clear = mix(vec3(0.02, 0.24, 0.29), vec3(0.20, 0.72, 0.70), smoothstep(0.25, 0.8, a.x * 0.6 + b.y * 0.4));
    clear = mix(clear, vec3(0.86, 0.94, 0.90), smoothstep(0.0, -0.75, p.y) * 0.65 * smoothstep(0.3, 0.7, a.z));
    clear += vec3(0.35, 0.6, 0.55) * pow(smoothstep(0.56, 0.75, b.x), 2.0) * 0.4;
    return mix(clear, vec3(0.92, 0.80, 0.52), cut * 0.8);
  }`,
});
/** The same crystal, atom by atom, beyond the border. */
const A = 0.112;
const ATOMS: Vec3[] = [];
for (let k = -12; k <= 12; k++) for (let j = -7; j <= 7; j++) for (let i = -8; i <= 8; i++) {
  const at: Vec3 = [(i + (j % 2) / 2 + (Math.abs(k) % 2) * 0.5) * A, k * A * 0.816, j * A * 0.866 + (Math.abs(k) % 2) * A * 0.289];
  const [x, z] = [Math.abs(at[0]), Math.abs(at[2])], wide = Math.max(x * 0.866 + z * 0.5, z);
  if (wide < 0.385 && wide * 0.8 + at[1] * 0.6 < 0.585 && wide * 0.8 - at[1] * 0.6 < 0.545) ATOMS.push(at);
}
const LATTICE = specks({
  count: ATOMS.length, solid: true, shine: 0.95, noise: true, spin: 0.35, tilt: [0.10, 0, -0.30],
  make: (random, i) => { const at = ATOMS[i] ?? [0, 0, 0]; const row = Math.round(at[1] / A / 0.816); return { at, colour: row % 2 ? '#e2b765' : random() < 0.5 ? '#4fb0ad' : '#3f9aa0', size: 0.098 }; },
  move: `${SHAPE} vec3 move(vec3 p) {
    float b = border(p), on = smoothstep(-0.02, 0.05, b), loose = smoothstep(0.34, 0.95, b);
    grow = on * (1.0 - loose * 0.25); vTint.a = on;
    // The farther from the crystal, the more room between them.
    vec3 away = normalize(vec3(0.55, -0.62, 0.0) + (vec3(seed, fract(seed * 7.3), fract(seed * 3.1)) - 0.5) * 1.3);
    float inside = smoothstep(-0.12, 0.02, crystal(p)); vShade = mix(0.62, 1.05, inside) + loose * 0.2;
    return p + away * loose * loose * (0.20 + 0.30 * seed) + 0.004 * (1.0 + loose * 5.0) * vec3(sin(time * 3.0 + seed * 60.0), sin(time * 2.6 + seed * 90.0), cos(time * 3.3 + seed * 70.0));
  }`,
});
/** Lines of light that follow the edges. */
const EDGE = threads({
  count: 60, points: 50, width: 0.004, strength: 1.2, colour: '#94d2bd', spin: 0.35, tilt: [0.10, 0, -0.30],
  path: `vec3 path(float s, float id) {
    float turn = floor(luck.x * 6.0) / 6.0 * 6.2832 + 0.5236, run = fract(luck.y + time * 0.05 * (0.5 + luck.z)); float y = mix(-0.60, 0.62, clamp(run + (s - 0.5) * 0.35, 0.0, 1.0));
    vTint.a = 0.55 * sin(s * 3.14159) * smoothstep(0.0, 0.1, run) * smoothstep(1.0, 0.9, run);
    return vec3(cos(turn) * 0.468, y, sin(turn) * 0.468);
  }`,
});

const scenes: Scenes = {
  cover: { Thing: together(GEM, LATTICE, EDGE), radius: 1, room: 0.86, from: [0.1, 0.06, 1] },
};

export default scenes;
