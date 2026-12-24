import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Bolts, Metal, Slab } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const CORNERS: Vec3[] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z): Vec3 => [x, y, z])));
const TURN = Math.PI / 2;

/** A box of brass and glass. The dial makes it smaller. */
export function Cage({ controls }: ThingProps) {
  const box = useRef<Group>(null);
  useFrame(() => box.current?.scale.setScalar(0.64 + (0.17 - 0.64) * controls.current.dial));
  return (
    <group ref={box}>
      {([[0, 0, 0], [0, 0, TURN], [0, TURN, 0]] as Vec3[]).map((rotation, i) => (
        <group key={i} rotation={rotation}>
          {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Slab key={`${a}${b}`} size={[2, 0.055, 0.055]} position={[0, a, b]} corner={0.01} bevel={0.008}><Metal tone="brass" /></Slab>))}
        </group>
      ))}
      {CORNERS.map((at) => <mesh key={at.join()} position={at} castShadow><boxGeometry args={[0.13, 0.13, 0.13]} /><Metal tone="black" /></mesh>)}
      <Bolts at={CORNERS.map(([x, y, z]): Vec3 => [x * 1.07, y, z])} radius={0.034} height={0.02} axis="x"><Metal tone="steel" /></Bolts>
      <Bolts at={CORNERS.map(([x, y, z]): Vec3 => [x, y, z * 1.07])} radius={0.034} height={0.02} axis="z"><Metal tone="steel" /></Bolts>
      <mesh renderOrder={4}>
        <boxGeometry args={[1.98, 1.98, 1.98]} />
        <meshPhysicalMaterial color="#94d2bd" transparent opacity={0.07} roughness={0.04} clearcoat={1} depthWrite={false} envMapIntensity={1.6} />
      </mesh>
    </group>
  );
}
