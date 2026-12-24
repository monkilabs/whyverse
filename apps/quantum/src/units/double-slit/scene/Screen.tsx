import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, MeshStandardMaterial } from 'three';
import { Bolts, clamp, Frame, Metal, Pipe, Round, Slab } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const SIDE = -Math.PI / 2;
const TURN = Math.PI / 2;
const SLITS = [[-0.17, 0, 0.055, 0.62, 0.002], [0.17, 0, 0.055, 0.62, 0.002]] as const;
const CORNERS = (x: number, y: number, z: number): Vec3[] => [[z, y, x], [z, -y, x], [z, y, -x], [z, -y, -x]];

/** An electron gun, a plate with two openings, and a screen that lights up where it is hit. With `watched`, two lamps look at the openings. */
export const Bench = (watched: boolean) =>
  function Bench({ controls, current }: ThingProps) {
    const tip = useRef<MeshStandardMaterial>(null);
    const eyes = useRef<Group>(null);
    const lamps = useRef<(MeshStandardMaterial | null)[]>([]);
    useFrame(() => {
      const { poked, time } = controls.current;
      if (tip.current) tip.current.emissiveIntensity = 1.6 + Math.sin(time * 17) * 0.5;
      const looks = current && poked < 40 ? clamp(poked / 1.2) : 0;
      for (const lamp of lamps.current) if (lamp) lamp.emissiveIntensity = 0.15 + looks * 5;
    });
    return (
      <group>
        {/* The gun. */}
        <group position={[-1.12, 0, 0]} rotation-z={SIDE}>
          <Round points={[[0, -0.26], [0.1, -0.26], [0.115, -0.245], [0.115, 0.1], [0.14, 0.12], [0.14, 0.17], [0.115, 0.19], [0.06, 0.27], [0.035, 0.27], [0.035, 0.2], [0, 0.2]]}><Metal tone="steel" /></Round>
          {[-0.16, -0.08, 0].map((y) => <Round key={y} points={[[0.11, y - 0.02], [0.135, y - 0.02], [0.14, y], [0.135, y + 0.02], [0.11, y + 0.02]]}><Metal tone="copper" /></Round>)}
          <mesh position-y={0.235}><sphereGeometry args={[0.026, 24, 16]} /><meshStandardMaterial ref={tip} color="#ca6702" emissive="#ffb866" emissiveIntensity={2} /></mesh>
        </group>
        <Pipe through={[[-1.38, 0, 0], [-1.5, 0.0, 0.02], [-1.56, -0.12, 0.05], [-1.52, -0.36, 0.08], [-1.4, -0.52, 0.05]]} width={0.022}><meshStandardMaterial color="#0b2229" roughness={0.6} /></Pipe>
        {/* The plate. */}
        <group position-x={-0.35} rotation-y={TURN}>
          <Slab size={[1.12, 0.92, 0.012]} holes={SLITS} corner={0.01} bevel={0.002}><Metal tone="copper" /></Slab>
          <Frame size={[1.32, 1.1, 0.07]} border={0.105} corner={0.03}><Metal tone="black" /></Frame>
        </group>
        <Bolts at={CORNERS(0.61, 0.5, -0.392)} radius={0.02} height={0.02} axis="x"><Metal tone="steel" /></Bolts>
        {/* The screen. */}
        <group position-x={0.66} rotation-y={TURN}>
          <Slab size={[1.86, 1.02, 0.02]} corner={0.02}><meshPhysicalMaterial color="#04191f" roughness={0.12} clearcoat={1} /></Slab>
          <Frame size={[1.98, 1.14, 0.09]} position={[0, 0, 0.01]} border={0.07} corner={0.035}><Metal tone="black" /></Frame>
        </group>
        <Bolts at={CORNERS(0.955, 0.535, 0.612)} radius={0.018} height={0.02} axis="x"><Metal tone="steel" /></Bolts>
        {/* The rail that all of it stands on. */}
        {[-0.24, 0.24].map((z) => <Slab key={z} size={[2.2, 0.06, 0.05]} position={[-0.24, -0.62, z]} corner={0.01}><Metal tone="dull" /></Slab>)}
        {[-1.12, -0.35, 0.66].map((x) => <Slab key={x} size={[0.1, 0.6, 0.05]} position={[x, -0.585, 0]} rotation={[TURN, 0, 0]} corner={0.015}><Metal tone="black" /></Slab>)}
        <Round position={[-1.12, -0.36, 0]} points={[[0, -0.22], [0.03, -0.22], [0.03, 0.26], [0, 0.26]]} segments={32}><Metal tone="steel" /></Round>
        {watched && (
          <group ref={eyes}>
            {[-1, 1].map((side, i) => (
              <group key={side} position={[-0.1, 0.36, side * 0.17]} rotation-z={0.72}>
                <Round points={[[0, 0.12], [0.045, 0.12], [0.05, 0.11], [0.05, -0.02], [0.062, -0.04], [0.062, -0.08], [0.05, -0.08], [0, -0.06]]} segments={48}><Metal tone="brass" /></Round>
                <mesh position-y={-0.07} rotation-x={TURN}><circleGeometry args={[0.046, 32]} /><meshStandardMaterial ref={(lamp) => { lamps.current[i] = lamp; }} color="#0a9396" emissive="#ee6a3a" emissiveIntensity={0.2} /></mesh>
                <Pipe through={[[0, 0.12, 0], [0.03, 0.2, 0], [0.12, 0.24, 0], [0.24, 0.2, 0]]} width={0.009}><Metal tone="black" /></Pipe>
              </group>
            ))}
          </group>
        )}
      </group>
    );
  };

/** Two stones of a pier in the water, and the openings between them. The dial moves the openings apart. */
export function Pier({ controls }: ThingProps) {
  const [middle, left, right] = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null)];
  useFrame(() => {
    const half = 0.05 + 0.31 * controls.current.dial;
    // The openings are 0.07 wide, on both sides of the block in the middle.
    middle.current?.scale.set(1, 1, Math.max(0.02, half * 2 - 0.07));
    left.current?.position.set(0, 0, half + 0.035);
    right.current?.position.set(0, 0, -half - 0.035);
  });
  const stone = <meshStandardMaterial color="#8d9c98" roughness={0.75} />;
  return (
    <group position={[-0.72, 0, 0]}>
      <group ref={middle}><mesh castShadow receiveShadow><boxGeometry args={[0.075, 0.3, 1]} />{stone}</mesh></group>
      {([[left, 1], [right, -1]] as const).map(([ref, side]) => (
        <group key={side} ref={ref}><mesh position-z={side * 0.36} castShadow receiveShadow><boxGeometry args={[0.075, 0.3, 0.72]} />{stone}</mesh></group>
      ))}
    </group>
  );
}
