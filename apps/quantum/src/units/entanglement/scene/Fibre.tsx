import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, MeshStandardMaterial } from 'three';
import { Bolts, clamp, Metal, Round, Slab, threads, together, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

const TURN = Math.PI / 2;

/** One photon after another, each swinging in one of four directions: that is the key. Whoever measures one changes it. */
const Photons = threads({
  count: 9 * 3, points: 90, width: 0.0085, strength: 2.4, colour: '#94d2bd',
  path: /* glsl */ `
    float chance(float n) { return fract(sin(n * 91.7) * 4375.5); }
    vec3 path(float s, float id) {
      float k = mod(id, 9.0), layer = floor(id / 9.0);
      float run = time * 0.075 + k / 9.0, t = fract(run), mine = floor(run) * 9.0 + k;
      float u = (s - 0.5) * 0.24, x = -1.04 + t * 2.08 + u;
      float spy = poked < 8.0 ? smoothstep(0.35, 0.8, poked) * smoothstep(8.0, 7.2, poked) : 0.0;
      float hit = spy * smoothstep(-0.01, 0.03, x);
      float swing = mix(floor(chance(mine) * 4.0) * 0.7854, chance(mine + 0.3) * 3.1416, hit);
      float body = exp(-u * u / 0.0024);
      float high = sin(u * 190.0 - time * 7.0) * 0.105 * body * (1.0 - layer * 0.34);
      vTint.rgb = mix(vTint.rgb, vec3(0.95, 0.30, 0.10), hit);
      vTint.a = smoothstep(0.02, 0.35, body) * (layer < 0.5 ? 1.0 : 0.28) * smoothstep(-1.0, -0.9, x) * smoothstep(1.0, 0.9, x);
      return vec3(x, cos(swing) * high, sin(swing) * high);
    }`,
});

/** A glass fibre with its jacket cut open, and the clip of somebody who listens in. */
function Cable(props: ThingProps) {
  const { controls, current } = props;
  const clip = useRef<Group>(null);
  const lamp = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    const { poked, time } = controls.current;
    const there = current && poked < 8 ? clamp(poked / 0.45) * clamp((8 - poked) / 0.6) : 0;
    if (clip.current) {
      clip.current.visible = there > 0.01;
      clip.current.position.y = (1 - there) ** 2 * 0.5;
      clip.current.scale.setScalar(0.75 + 0.25 * there);
    }
    if (lamp.current) lamp.current.emissiveIntensity = Math.sin(time * 9) > 0 ? 4 : 0.6;
  });
  return (
    <Turning {...props}>
      <mesh rotation-z={TURN} renderOrder={3}>
        <cylinderGeometry args={[0.15, 0.15, 1.9, 96, 1, true]} />
        <meshPhysicalMaterial color="#94d2bd" transparent opacity={0.13} roughness={0.03} metalness={0} clearcoat={1} depthWrite={false} side={2} envMapIntensity={1.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.94} rotation-z={side < 0 ? TURN : -TURN}>
          {/* Coating, strength yarn, jacket. */}
          <Round points={[[0.152, -0.24], [0.178, -0.24], [0.178, 0.3], [0.152, 0.3]]}><Metal tone="white" /></Round>
          <Bolts at={Array.from({ length: 60 }, (_, i) => [Math.cos((i / 60) * TURN * 4) * 0.192, 0.02, Math.sin((i / 60) * TURN * 4) * 0.192])} radius={0.0095} height={0.32} sides={8}><meshStandardMaterial color="#d8b04a" roughness={0.7} /></Bolts>
          <Round points={[[0.2, -0.06], [0.236, -0.06], [0.244, -0.05], [0.244, 0.32], [0.2, 0.32]]}><meshStandardMaterial color="#0b4a54" roughness={0.55} /></Round>
        </group>
      ))}
      <group ref={clip} visible={false}>
        {[1, -1].map((side) => (
          <group key={side} rotation-x={side < 0 ? Math.PI : 0}>
            <Slab size={[0.3, 0.42, 0.13]} position={[0, 0.235, 0]} rotation={[TURN, 0, 0]} corner={0.03}><Metal tone="black" /></Slab>
            <Slab size={[0.24, 0.1, 0.36]} position={[0, 0.17, 0]} corner={0.012}><Metal tone="dull" /></Slab>
            <Bolts at={[[-0.11, 0.305, -0.16], [0.11, 0.305, -0.16], [-0.11, 0.305, 0.16], [0.11, 0.305, 0.16]]} radius={0.017} height={0.018} sides={6}><Metal tone="steel" /></Bolts>
          </group>
        ))}
        <mesh position={[0.06, 0.31, 0.08]}><sphereGeometry args={[0.018, 24, 16]} /><meshStandardMaterial ref={lamp} color="#bb3e03" emissive="#ff4a14" emissiveIntensity={2} /></mesh>
      </group>
    </Turning>
  );
}

export const Fibre = together(Cable, Photons);
