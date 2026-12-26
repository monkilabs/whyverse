import { inBall, randomFrom, specks, threads, together, volume } from '@stage/things';
import type { Vec3 } from '@stage';

/**
 * The dial climbs from step 38 to step 72, as the experiment did. The edge grows with the square of the step, and the gas is
 * equally dense everywhere, so about as many atoms end up inside as were really counted: 3 at the lowest step and 160 at the highest.
 */
const FULL = 0.8;
const GAS = 1.06;
const INSIDE = 160;
const EDGE = /* glsl */ `
  float edge() { float n = mix(38.0, 72.0, dial) / 72.0; return ${FULL} * n * n; }
`;

/** The gas: atoms that keep their distance from each other, and from the giant's core. */
const ATOMS: Vec3[] = [[0, 0, 0]];
const random = randomFrom(11);
while (ATOMS.length <= INSIDE * (GAS / FULL) ** 3) {
  // Of a few places, the one that is farthest from all others.
  let [best, far]: [Vec3, number] = [[0, 0, 0], 0];
  for (let i = 0; i < 14; i++) {
    const [x, y, z] = inBall(random);
    const at: Vec3 = [x * GAS, y * GAS, z * GAS];
    const gap = Math.min(...ATOMS.map((other) => Math.hypot(other[0] - at[0], other[1] - at[1], other[2] - at[2])));
    if (gap > far) [best, far] = [at, gap];
  }
  ATOMS.push(best);
}
ATOMS.shift();

/** Those outside are cold and blue. Whoever is inside glows in the electron's wave, and is held in it. */
const GUESTS = specks({
  count: ATOMS.length, solid: true, shine: 0.8,
  make: (_, i) => ({ at: ATOMS[i] ?? [0, 0, 0], colour: '#3d7f93', size: 0.062 }),
  move: `${EDGE} vec3 move(vec3 p) {
    float r = length(p), in_ = smoothstep(edge() + 0.012, edge() - 0.03, r);
    vTint.rgb = mix(vTint.rgb, mix(vec3(1.0, 0.56, 0.16), vec3(1.0, 0.80, 0.42), seed), in_);
    // Whoever floats in front of the giant would look like a guest, so we look through them.
    vec4 seen = modelViewMatrix * vec4(p, 1.0), core = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float before_ = smoothstep(edge() + 0.09, edge() + 0.02, distance(seen.xy / seen.z, core.xy / core.z) * abs(core.z)) * step(core.z, seen.z);
    vTint.a = mix(0.62 * smoothstep(${GAS}, ${GAS} - 0.2, r) * step(0.05, 1.0 - before_), 1.0, in_);
    grow = mix(0.8 * (1.0 - before_), 1.12, in_);
    // They hardly move: it is almost as cold as it can be.
    return p + 0.006 * sin(time * vec3(0.7, 0.9, 0.8) + seed * 40.0) * (1.0 - 0.5 * in_);
  }`,
});
const HALOS = specks({
  count: ATOMS.length,
  make: (_, i) => ({ at: ATOMS[i] ?? [0, 0, 0], colour: '#ff9a3a', size: 0.16, strength: 0.3 }),
  move: `${EDGE} vec3 move(vec3 p) { vTint.a *= smoothstep(edge() + 0.012, edge() - 0.03, length(p)) * (0.75 + 0.25 * sin(time * 0.8 + seed * 30.0)); return p; }`,
});
const CORE = specks({
  count: 2, make: (_, i) => ({ at: [0, 0, 0], colour: i ? '#ff5a2a' : '#ffffff', size: i ? 0.3 : 0.085, strength: i ? 0.9 : 3 }),
});

/** The electron: a wave that fills all of the giant, in shells, and is strongest at the edge. */
const WAVE = volume({
  radius: 0.86, steps: 40,
  look: `${EDGE} vec4 look(vec3 p) {
    float big = edge() / 0.86, x = length(p) / big;
    float shells = pow(0.5 + 0.5 * cos(sqrt(max(x, 0.0)) * 44.0 - time * 0.5), 3.0);
    float in_ = smoothstep(1.03, 0.96, x), grain = soft(p * 0.6 + vec3(0.0, time * 0.008, 0.0)).r;
    float light = in_ * (0.012 + 0.13 * shells * x * x * x + 0.30 * pow(x, 18.0)) * (0.4 + 1.2 * grain);
    return vec4(mix(vec3(0.95, 0.42, 0.12), vec3(1.0, 0.72, 0.34), x) * light / max(big, 0.25) * 0.85, 0.0);
  }`,
});
/** Its edge, drawn as many paths around the core. No path is real, only the wave. */
const PATHS = threads({
  count: 48, points: 160, width: 0.0034, strength: 1.4, colour: '#ffc46a',
  path: /* glsl */ `
    ${EDGE}
    vec3 path(float s, float id) {
      float up = luck.x * 2.0 - 1.0, turn = luck.y * 6.2832, a = s * 6.2832;
      vec3 axis = vec3(cos(turn) * sqrt(1.0 - up * up), up, sin(turn) * sqrt(1.0 - up * up));
      vec3 one = normalize(cross(axis, vec3(0.31, 0.9, 0.2))), two = cross(axis, one);
      float run = pow(0.5 + 0.5 * cos(a - time * (0.5 + 0.4 * luck.z) + luck.w * 6.2832), 6.0);
      vTint.a = 0.05 + 0.36 * run;
      return (one * cos(a) + two * sin(a)) * edge() * (1.0 + 0.012 * sin(a * 9.0 + time + luck.w * 6.0));
    }`,
});

export const guests = together(WAVE, PATHS, HALOS, GUESTS, CORE);
