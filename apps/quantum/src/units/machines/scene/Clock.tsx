import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, MeshStandardMaterial } from 'three';
import { bell, Bolts, Metal, Pipe, Round, Slab, specks, threads, together, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const TURN = Math.PI * 2;
const around = (count: number, radius: number, y: number, from = 0): Vec3[] => Array.from({ length: count }, (_, i) => [Math.cos(from + (i / count) * TURN) * radius, y, Math.sin(from + (i / count) * TURN) * radius]);

/** An atomic fountain: lasers cool a ball of caesium and toss it up through a copper box full of microwaves. It falls back, and one more second is counted. */
function Tower(props: ThingProps) {
  const { controls, current } = props;
  const hand = useRef<Group>(null);
  const lamp = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    const { time, pokes, poked } = controls.current;
    const ticks = time + (current ? pokes : 0);
    // It jumps from mark to mark, with a small swing after each.
    const part = ticks % 1;
    if (hand.current) hand.current.rotation.z = -((Math.floor(ticks) + 1 - Math.exp(-part * 16) * Math.cos(part * 40)) / 60) * TURN;
    if (lamp.current) lamp.current.emissiveIntensity = 0.4 + 5 * Math.exp(-part * 6) + (current ? 6 * Math.exp(-poked * 4) : 0);
  });
  const flange = (y: number, r = 0.2) => (
    <group key={y} position-y={y}>
      <Round points={[[0.13, -0.022], [r, -0.022], [r + 0.006, -0.016], [r + 0.006, 0.016], [r, 0.022], [0.13, 0.022]]}><Metal tone="steel" /></Round>
      <Bolts at={around(14, r - 0.026, 0.027)} radius={0.011} height={0.016}><Metal tone="dull" /></Bolts>
    </group>
  );
  return (
    <Turning {...props}>
      {/* The glass tube, copper box and steel chamber. */}
      <mesh position-y={0.46} renderOrder={4}><cylinderGeometry args={[0.13, 0.13, 0.86, 64, 1, true]} /><meshPhysicalMaterial color="#94d2bd" transparent opacity={0.13} roughness={0.02} clearcoat={1} depthWrite={false} side={2} envMapIntensity={1.8} /></mesh>
      {flange(0.9)}{flange(0.02)}
      <Round position={[0, 0.92, 0]} points={[[0, 0.1], [0.06, 0.1], [0.07, 0.09], [0.07, 0.02], [0.13, 0.0]]}><Metal tone="steel" /></Round>
      {[0.09, 0.27].map((y) => <Round key={y} position={[0, y, 0]} points={[[0.05, -0.02], [0.155, -0.02], [0.165, -0.01], [0.165, 0.01], [0.155, 0.02], [0.05, 0.02], [0.05, -0.02]]}><Metal tone="copper" /></Round>)}
      <Bolts at={around(8, 0.146, 0.18)} radius={0.011} height={0.18} sides={16}><Metal tone="copper" /></Bolts>
      <Pipe through={[[0.16, 0.18, 0], [0.3, 0.18, 0], [0.36, 0.14, 0], [0.38, 0.0, 0], [0.38, -0.5, 0.05], [0.34, -0.8, 0.1]]} width={0.014}><Metal tone="copper" /></Pipe>
      <mesh position-y={-0.24} castShadow receiveShadow><sphereGeometry args={[0.215, 64, 40]} /><Metal tone="steel" /></mesh>
      {flange(-0.44, 0.18)}
      <Round position={[0, -0.62, 0]} points={[[0, -0.2], [0.1, -0.2], [0.1, 0.18], [0, 0.18]]}><Metal tone="dull" /></Round>
      {/* Six windows for six lasers. */}
      {([[0, 0], [TURN / 4, 0], [TURN / 2, 0], [(TURN * 3) / 4, 0]] as const).map(([a]) => (
        <group key={a} position-y={-0.24} rotation-y={a + 0.35}>
          <Round position={[0.24, 0, 0]} rotation={[0, 0, -TURN / 4]} points={[[0.056, -0.05], [0.075, -0.05], [0.075, 0.03], [0.1, 0.03], [0.106, 0.036], [0.106, 0.062], [0.1, 0.068], [0.056, 0.068]]} segments={48}><Metal tone="steel" /></Round>
          <Bolts at={around(8, 0.088, 0).map(([x, , z]): Vec3 => [0.31, x, z])} radius={0.008} height={0.01} axis="x"><Metal tone="dull" /></Bolts>
          <mesh position={[0.3, 0, 0]} rotation-y={TURN / 4}><circleGeometry args={[0.056, 40]} /><meshPhysicalMaterial color="#5a1206" emissive="#c2300a" emissiveIntensity={0.7} roughness={0.03} clearcoat={1} /></mesh>
        </group>
      ))}
      {/* Rods and base. */}
      {around(4, 0.42, 0, TURN / 8).map(([x, , z]) => <Round key={`${x}`} position={[x, 0.03, z]} points={[[0, -0.86], [0.017, -0.86], [0.017, 0.9], [0, 0.9]]} segments={24}><Metal tone="steel" /></Round>)}
      {[-0.84, 0.93].map((y, i) => (
        <Round key={y} position={[0, y, 0]} points={i ? [[0.21, -0.014], [0.48, -0.014], [0.485, 0], [0.48, 0.014], [0.21, 0.014], [0.21, -0.014]] : [[0, 0.03], [0.5, 0.03], [0.52, 0.02], [0.52, -0.04], [0, -0.04]]}><Metal tone="black" /></Round>
      ))}
      {/* The dial: sixty marks and a hand. */}
      <group position={[0, -0.6, 0.45]} rotation-x={-0.14}>
        <Round rotation={[TURN / 4, 0, 0]} points={[[0, -0.03], [0.2, -0.03], [0.222, -0.02], [0.222, 0.02], [0.21, 0.03], [0.196, 0.03], [0.196, 0.008], [0, 0.008]]}><Metal tone="black" /></Round>
        {Array.from({ length: 60 }, (_, i) => (
          <mesh key={i} position={[Math.sin((i / 60) * TURN) * 0.172, Math.cos((i / 60) * TURN) * 0.172, 0.011]} rotation-z={-(i / 60) * TURN}><planeGeometry args={[i % 5 ? 0.0022 : 0.005, i % 5 ? 0.014 : 0.028]} /><meshBasicMaterial color={i % 5 ? '#94d2bd' : '#e9d8a6'} /></mesh>
        ))}
        <group ref={hand} position-z={0.018}><mesh position-y={0.062}><boxGeometry args={[0.0055, 0.2, 0.003]} /><meshStandardMaterial color="#ee9b00" emissive="#ca6702" emissiveIntensity={1.4} /></mesh></group>
        <mesh position-z={0.02}><sphereGeometry args={[0.011, 20, 12]} /><meshStandardMaterial ref={lamp} color="#ee9b00" emissive="#ff9a3a" /></mesh>
      </group>
      <Slab size={[0.06, 0.2, 0.1]} position={[0, -0.72, 0.4]} corner={0.01}><Metal tone="dull" /></Slab>
    </Turning>
  );
}

/** One toss: up, slower and slower, and down again. Twice through the copper box. */
const TOSS = /* glsl */ `
  float toss_() { return fract(time * 0.36); }
  float high_(float t) { return -0.24 + 4.0 * 0.93 * t * (1.0 - t); }
`;
const Atoms = specks({
  count: 2400, make: (random) => ({ at: [bell(random), bell(random), bell(random)], colour: random() < 0.7 ? '#94d2bd' : '#f0c98a', size: 0.012, strength: 1.2 }),
  move: `${TOSS} vec3 move(vec3 p) {
    float t = toss_(), wide_ = mix(0.022, 0.055, t);
    vTint.rgb *= 1.6; vTint.a *= 0.55 * smoothstep(0.0, 0.04, t) * smoothstep(1.0, 0.95, t);
    return vec3(0.0, high_(t), 0.0) + p * wide_;
  }`,
});
const Lasers = threads({
  count: 40, points: 60, width: 0.006, strength: 1.8, colour: '#ff5a2a',
  helpers: TOSS,
  path: `vec3 path(float s, float id) {
    float side = mod(id, 4.0), a = side * 1.5708 - 0.35, r = mix(0.85, 0.3, s);
    float t = toss_();
    float b = luck.x * 6.2832, o = sqrt(luck.y) * 0.04;
    vTint.a = (0.10 + 0.5 * smoothstep(0.12, 0.0, min(t, 1.0 - t))) * smoothstep(0.0, 0.4, s) * (0.5 + 0.5 * sin(s * 40.0 - time * 14.0));
    vec3 q = vec3(cos(a) * r, -0.24, sin(a) * r);
    return q + vec3(-sin(a) * cos(b), sin(b), cos(a) * cos(b)) * o;
  }`,
});
/** The microwaves in the box: a wave that stands. */
const Waves = threads({
  count: 26, points: 90, width: 0.0035, strength: 1.7, colour: '#ee9b52',
  helpers: TOSS,
  path: `vec3 path(float s, float id) {
    float a = s * 6.2832, k = id / 26.0;
    float near_ = exp(-pow((high_(toss_()) - 0.18) * 9.0, 2.0));
    vTint.a = 0.22 + 0.7 * near_;
    float y = 0.18 + (k - 0.5) * 0.12;
    float r = 0.125 + 0.012 * sin(a * 9.0) * sin(time * 9.0 + k * 3.0);
    return vec3(cos(a) * r, y + 0.012 * cos(a * 9.0) * cos(time * 9.0), sin(a) * r);
  }`,
});
const Turned = together(Atoms, Waves, Lasers);
export const Clock = together(Tower, Turned);
