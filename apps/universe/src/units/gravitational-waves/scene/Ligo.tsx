import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Bolts, Metal, pulse, Round, sheet, Slab, threads, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const TURN = Math.PI / 2;

/** The land it stands on, and the wave that passes underneath. */
const Ground = sheet({
  size: 1.35, colours: ['#012a35', '#07323a', '#94d2bd'], high: 0.06, lines: 46, glow: 0.1,
  rise: 'float rise(vec2 p) { float on = clamp(poked * 1.5, 0.0, 1.0) * clamp((6.5 - poked) * 0.6, 0.0, 1.0); return on * 0.05 * sin((p.x + p.y) * 9.0 - time * 5.0) - 0.05; }',
});

/** Light that runs up and down in both arms. */
const Light = threads({
  count: 22, points: 200, width: 0.0045, strength: 2.6, colour: '#ff4a24',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float stretch = clamp(poked * 1.5, 0.0, 1.0) * clamp((6.5 - poked) * 0.6, 0.0, 1.0) * sin(time * 5.0) * 0.14;
      float arm = mod(id, 2.0), along = s * 1.13, a = luck.x * 6.2832, r = sqrt(luck.y) * 0.012;
      float back = step(0.5, luck.z) * 2.0 - 1.0;
      vTint.a = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(along * 38.0 + back * time * 7.0 + luck.w), 3.0);
      vec3 q = arm < 0.5 ? vec3(along * (1.0 + stretch), 0.055 + cos(a) * r, sin(a) * r) : vec3(sin(a) * r, 0.055 + cos(a) * r, -along * (1.0 - stretch));
      return q + vec3(-0.45, 0.0, 0.45);
    }`,
});

const ROOF: Vec3[] = [[-0.07, 0.146, 0.05], [0.07, 0.146, 0.05], [-0.07, 0.146, -0.06], [0.02, 0.146, -0.07]];

/** One arm: a steel tube in a cover of concrete, cut open so that the light shows, and the house with the mirror at its end. */
function Arm() {
  return (
    <group>
      <mesh position={[0.61, 0.055, 0]} rotation-z={TURN} renderOrder={3}>
        <cylinderGeometry args={[0.03, 0.03, 0.98, 40, 1, true]} />
        <meshPhysicalMaterial color="#94d2bd" transparent opacity={0.16} roughness={0.05} metalness={0.2} clearcoat={1} depthWrite={false} side={2} />
      </mesh>
      {Array.from({ length: 24 }, (_, i) => 0.135 + i * 0.0415).map((x) => (
        <mesh key={x} position={[x, 0.055, 0]} rotation-y={TURN} castShadow><torusGeometry args={[0.032, 0.0035, 8, 40]} /><Metal tone="steel" /></mesh>
      ))}
      {/* The cover: half of it is taken away. */}
      {Array.from({ length: 12 }, (_, i) => 0.155 + i * 0.083).map((x) => (
        <mesh key={x} position={[x, 0.005, 0]} rotation={[0, 0, -TURN]} castShadow receiveShadow><cylinderGeometry args={[0.078, 0.078, 0.076, 40, 1, true, Math.PI, Math.PI * 0.62]} /><meshStandardMaterial color="#9aa9a4" roughness={0.9} side={2} /></mesh>
      ))}
      <Slab size={[0.99, 0.2, 0.014]} position={[0.61, -0.002, 0]} rotation={[TURN, 0, 0]} corner={0.004} bevel={0.003}><meshStandardMaterial color="#5c6f6e" roughness={0.95} /></Slab>
      <group position={[1.2, 0, 0]}>
        <Slab size={[0.15, 0.1, 0.17]} position={[0, 0.05, 0]} corner={0.004} bevel={0.004}><meshStandardMaterial color="#d6dad0" roughness={0.75} /></Slab>
        <Slab size={[0.165, 0.185, 0.012]} position={[0, 0.106, 0]} rotation={[TURN, 0, 0]} corner={0.004} bevel={0.003}><meshStandardMaterial color="#0a5a64" roughness={0.6} /></Slab>
        <Round position={[-0.03, 0.12, 0.03]} points={[[0, 0.03], [0.02, 0.03], [0.022, 0.026], [0.022, -0.01]]} segments={24}><Metal tone="steel" /></Round>
      </group>
    </group>
  );
}

/** LIGO from above: two arms at a right angle. A press stretches one and squeezes the other, a trillion times too much. */
export function Ligo(props: ThingProps) {
  const one = useRef<Group>(null);
  const two = useRef<Group>(null);
  useFrame(() => {
    const { poked, time, moving } = props.controls.current;
    const wave = (props.current ? pulse(poked, 0.6, 4.2, 1.6) : 0) * (moving ? Math.sin(time * 5) : 1) * 0.14;
    one.current?.scale.set(1 + wave, 1, 1);
    two.current?.scale.set(1, 1, 1 - wave);
  });
  return (
    <Turning {...props}>
      {/* The hand turns all of it; the press still has to reach the parts. */}
      <Ground {...props} />
      <Light {...props} />
      <group position={[-0.45, 0, 0.45]}>
        {/* The house in the corner, where the light is split and meets again. */}
        <Slab size={[0.25, 0.11, 0.25]} position={[0, 0.055, 0]} corner={0.005} bevel={0.004}><meshStandardMaterial color="#d6dad0" roughness={0.75} /></Slab>
        <Slab size={[0.27, 0.27, 0.014]} position={[0, 0.118, 0]} rotation={[TURN, 0, 0]} corner={0.006} bevel={0.004}><meshStandardMaterial color="#0a5a64" roughness={0.6} /></Slab>
        <Slab size={[0.13, 0.075, 0.13]} position={[0, 0.15, 0]} corner={0.004} bevel={0.004}><meshStandardMaterial color="#d6dad0" roughness={0.75} /></Slab>
        <Slab size={[0.145, 0.145, 0.01]} position={[0, 0.193, 0]} rotation={[TURN, 0, 0]} corner={0.004} bevel={0.003}><meshStandardMaterial color="#0a5a64" roughness={0.6} /></Slab>
        <Bolts at={ROOF} radius={0.014} height={0.035} sides={20}><Metal tone="steel" /></Bolts>
        {[-0.09, -0.03, 0.03, 0.09].flatMap((x) => [<Slab key={x} size={[0.034, 0.03, 0.004]} position={[x, 0.062, 0.1265]} corner={0.002} bevel={0.001}><meshStandardMaterial color="#04222a" emissive="#ee9b52" emissiveIntensity={0.5} roughness={0.1} /></Slab>])}
        <Slab size={[0.2, 0.09, 0.14]} position={[-0.2, 0.04, 0.06]} corner={0.004} bevel={0.004}><meshStandardMaterial color="#b9c0b6" roughness={0.75} /></Slab>
        <group ref={one}><Arm /></group>
        <group ref={two}><group rotation-y={TURN}><Arm /></group></group>
      </group>
    </Turning>
  );
}
