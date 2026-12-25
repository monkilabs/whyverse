import { Metal, Round, specks, together, Turning, volume } from '@stage/things';
import type { ThingProps } from '@stage';

const FIRE = 'float fire() { return poked < 8.0 ? smoothstep(0.0, 0.8, poked) * smoothstep(8.0, 5.0, poked) : 0.0; }';

/** Blue flames in a ring, higher when somebody turns them up. */
const Flames = specks({
  count: 2600, noise: true,
  make: (random) => { const turn = Math.floor(random() * 28) / 28 * Math.PI * 2 + (random() - 0.5) * 0.09, r = 0.27 + (random() - 0.5) * 0.03; return { at: [Math.cos(turn) * r, random(), Math.sin(turn) * r], colour: random() < 0.8 ? '#3f8dff' : '#9fd0ff', size: 0.034, strength: 0.42 }; },
  move: `${FIRE} vec3 move(vec3 p) { float t = fract(p.y + time * (0.9 + seed * 0.6)), f = fire(); vTint.rgb = mix(vTint.rgb, vec3(1.0, 0.55, 0.2), smoothstep(0.55, 1.0, t) * 0.8); vTint.a *= (1.0 - t) * smoothstep(0.0, 0.1, t); grow = 1.1 - 0.7 * t; return vec3(p.x * (1.0 - t * 0.14), -0.80 + t * (0.15 + 0.13 * f), p.z * (1.0 - t * 0.14)); }`,
});
const Bubbles = specks({
  count: 420, solid: true, shine: 1, noise: true,
  make: (random) => { const turn = random() * Math.PI * 2, r = 0.42 * Math.sqrt(random()); return { at: [Math.cos(turn) * r, random(), Math.sin(turn) * r], colour: '#bfe9ee', size: 0.018 + random() ** 3 * 0.055 }; },
  move: `${FIRE} vec3 move(vec3 p) { float f = fire(), t = fract(p.y + time * (0.22 + seed * 0.2) * (1.0 + f * 0.4)); float on = step(seed, 0.42 + 0.58 * f); grow = on * (0.45 + 0.75 * t); vTint.a = 0.30 * on * smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t); float wob = 0.025 * sin(time * 5.0 + seed * 60.0) * t; return vec3(p.x + wob, -0.50 + t * 0.66, p.z + wob); }`,
});
const Water = volume({
  radius: 0.75, steps: 30, at: [0, -0.17, 0],
  look: `${FIRE} vec4 look(vec3 p) { p *= 0.75; float r = length(p.xz); float top = 0.33 + 0.012 * sin(p.x * 30.0 + time * 7.0) * sin(p.z * 26.0 - time * 6.0) * (1.0 + 2.0 * fire()); float inside = smoothstep(0.468, 0.455, r) * smoothstep(top, top - 0.02, p.y) * smoothstep(-0.36, -0.345, p.y); float rim = smoothstep(top - 0.05, top, p.y); return vec4(mix(vec3(0.02, 0.30, 0.36), vec3(0.25, 0.70, 0.74), rim * 0.8) * inside * 1.7, inside * 1.5); }`,
});
function Glass(props: ThingProps) {
  return (
    <Turning {...props}>
      <Round points={[[0, -0.55], [0.44, -0.55], [0.48, -0.51], [0.485, 0.30], [0.505, 0.325], [0.495, 0.335], [0.47, 0.30], [0.468, -0.50], [0, -0.53]]}><meshPhysicalMaterial color="#d9f2f4" transparent opacity={0.16} roughness={0.04} clearcoat={1} depthWrite={false} side={2} /></Round>
      <Round points={[[0.40, -0.62], [0.52, -0.62], [0.52, -0.585], [0.40, -0.585], [0.40, -0.62]]}><Metal tone="black" /></Round>
      {[0, 1, 2, 3].map((i) => <group key={i} rotation-y={(i * Math.PI) / 2 + 0.6}><mesh position={[0.46, -0.75, 0]}><boxGeometry args={[0.035, 0.28, 0.05]} /><Metal tone="black" /></mesh></group>)}
      <Round points={[[0, -0.92], [0.3, -0.92], [0.31, -0.86], [0.29, -0.81], [0.24, -0.81], [0.22, -0.86], [0, -0.86]]}><Metal tone="brass" /></Round>
      <Round points={[[0, -0.95], [0.6, -0.95], [0.62, -0.93], [0.6, -0.9], [0, -0.9]]}><Metal tone="dull" /></Round>
    </Turning>
  );
}

/** A glass pot on a flame. */
export const Pot = together(Glass, Flames, Water, Bubbles);
