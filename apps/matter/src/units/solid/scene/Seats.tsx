import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, type Group, type Mesh } from 'three';
import { Metal, Round, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const ROWS = [{ radius: 0.34, height: -0.24, seats: 2 }, { radius: 0.64, height: -0.02, seats: 8 }, { radius: 0.94, height: 0.2, seats: 8 }];
const SEATS: Vec3[] = ROWS.flatMap(({ radius, height, seats }) => Array.from({ length: seats }, (_, i): Vec3 => { const turn = ((i + 0.25) / seats) * Math.PI * 2; return [Math.cos(turn) * radius, height, Math.sin(turn) * radius]; }));
/** So many sit there when the visitor comes. */
const FIRST = 6;
const rail = (radius: number): [number, number][] => [[radius - 0.055, -0.03], [radius + 0.055, -0.03], [radius + 0.055, 0], [radius - 0.055, 0], [radius - 0.055, -0.03]];

/** Rows of seats around a nucleus, like in a theatre in the round. Each press brings one more electron, and it takes the lowest seat that is free. */
export function Seats(props: ThingProps) {
  const electrons = useRef<Group>(null);
  const glow = useMemo(() => new Color('#8fd0ff').multiplyScalar(1.9), []);
  useFrame(() => {
    const { pokes, poked, time } = props.controls.current;
    // When all seats are taken, the next press empties the house.
    const taken = (FIRST - 1 + pokes) % SEATS.length + 1;
    electrons.current?.children.forEach((child, i) => {
      const mesh = child as Mesh, [x, y, z] = SEATS[i]!;
      const fresh = i === taken - 1 && props.current ? Math.max(0, 1 - poked / 0.75) : 0;
      mesh.visible = i < taken;
      mesh.position.set(x * (1 + fresh * 0.25), y + 0.085 + fresh * fresh * 1.1 + Math.sin(time * 1.6 + i * 2.1) * 0.008, z * (1 + fresh * 0.25));
    });
  });
  return (
    <Turning {...props} spin={0.8}>
      {ROWS.map(({ radius, height }) => <Round key={radius} position={[0, height, 0]} points={rail(radius)}><Metal tone="brass" /></Round>)}
      {ROWS.map(({ radius, height }, row) => <Round key={radius} position={[0, height, 0]} points={[[radius + 0.055, -0.012], [(ROWS[row + 1]?.radius ?? radius + 0.12) - 0.055, (ROWS[row + 1]?.height ?? height + 0.08) - height - 0.02]]}><meshPhysicalMaterial color="#06343b" roughness={0.45} metalness={0.3} side={2} /></Round>)}
      <Round position={[0, -0.27, 0]} points={[[0, 0], [0.29, 0]]}><meshPhysicalMaterial color="#06343b" roughness={0.45} metalness={0.3} side={2} /></Round>
      {SEATS.map(([x, y, z], i) => <Round key={i} position={[x, y, z]} points={[[0, 0.012], [0.03, 0.008], [0.044, 0.026], [0.052, 0.02], [0.05, -0.01]]} segments={24}><Metal tone="dull" /></Round>)}
      <group ref={electrons}>
        {SEATS.map((_, i) => <mesh key={i}><sphereGeometry args={[0.05, 24, 16]} /><meshBasicMaterial color={glow} toneMapped={false} /></mesh>)}
      </group>
      <mesh position={[0, -0.2, 0]}><sphereGeometry args={[0.085, 32, 24]} /><meshPhysicalMaterial color="#d8702c" emissive="#c04a10" emissiveIntensity={0.7} roughness={0.35} /></mesh>
    </Turning>
  );
}
