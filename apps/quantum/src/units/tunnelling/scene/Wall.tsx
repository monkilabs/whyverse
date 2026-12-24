import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import { Bolts, Frame, Metal } from '@stage/things';
import type { ThingProps } from '@stage';

/** The wall that no ball could pass, cut open like a specimen under glass. The dial makes it thinner; its right side stays where it is. */
export function Wall({ controls }: ThingProps) {
  const wall = useRef<Mesh>(null);
  const near = useRef<Group>(null);
  useFrame(() => {
    const thick = 0.2 + (0.025 - 0.2) * controls.current.dial;
    if (wall.current) {
      wall.current.scale.x = thick;
      wall.current.position.x = -thick / 2;
    }
    if (near.current) near.current.position.x = -thick;
  });
  const frame = (
    <group rotation-y={Math.PI / 2}>
      <Frame size={[1.22, 1.22, 0.05]} border={0.07} corner={0.03}><Metal tone="black" /></Frame>
    </group>
  );
  const at = [-0.575, 0.575].flatMap((y) => [-0.575, 0.575].map((z): [number, number, number] => [0, y, z]));
  return (
    <group>
      <mesh ref={wall} renderOrder={3}>
        <boxGeometry args={[1, 1.1, 1.1]} />
        <meshPhysicalMaterial color="#c2570c" emissive="#5a1c04" emissiveIntensity={0.5} roughness={0.16} clearcoat={1} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <group ref={near}><group position-x={-0.03}>{frame}<Bolts at={at.map(([, y, z]) => [-0.03, y, z])} radius={0.02} height={0.02} axis="x"><Metal tone="steel" /></Bolts></group></group>
      <group position-x={0.03}>{frame}</group>
    </group>
  );
}
