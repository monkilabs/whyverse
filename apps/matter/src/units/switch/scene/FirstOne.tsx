import { useMemo } from 'react';
import { ExtrudeGeometry, Shape } from 'three';
import { Bolts, Metal, Pipe, Round, Slab, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

/** The first transistor: a wedge with gold on its edges, pressed by a spring onto a crystal of germanium. */
export function FirstOne(props: ThingProps) {
  const wedge = useMemo(() => {
    const shape = new Shape().moveTo(-0.33, 0.52).lineTo(0.33, 0.52).lineTo(0.025, 0).lineTo(-0.025, 0).closePath();
    return new ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(0, 0, -0.1);
  }, []);
  const foil = (side: number) => {
    const angle = Math.atan2(0.305, 0.52);
    return <Slab size={[0.016, 0.6, 0.226]} position={[side * 0.194, 0.262, 0]} rotation={[0, 0, -side * angle]} corner={0.004} bevel={0.003}><Metal tone="gold" /></Slab>;
  };
  return (
    <Turning {...props}>
      <group position-y={-0.12}>
        {/* The crystal on its metal plate. */}
        <Slab size={[0.72, 0.09, 0.5]} position={[0, -0.06, 0]} corner={0.02}><meshPhysicalMaterial color="#5c6f78" metalness={0.9} roughness={0.22} clearcoat={0.6} /></Slab>
        <Slab size={[1.12, 0.05, 0.7]} position={[0, -0.14, 0]} corner={0.02}><Metal tone="brass" /></Slab>
        <Slab size={[1.5, 0.14, 0.9]} position={[0, -0.25, 0]} corner={0.03}><meshPhysicalMaterial color="#3b2416" roughness={0.5} clearcoat={0.4} /></Slab>
        <mesh geometry={wedge} castShadow><meshPhysicalMaterial color="#dfeeea" transparent opacity={0.42} roughness={0.12} clearcoat={1} depthWrite={false} /></mesh>
        {foil(-1)}{foil(1)}
        {/* A spring presses the wedge down. It hangs from an arm of plastic. */}
        <Pipe through={[[0, 0.98, 0], [0, 0.84, 0], [0.11, 0.80, 0], [-0.11, 0.74, 0], [0.11, 0.68, 0], [-0.11, 0.62, 0], [0, 0.57, 0], [0, 0.52, 0]]} width={0.013} segments={120}><Metal tone="steel" /></Pipe>
        <Slab size={[0.12, 1.2, 0.34]} position={[-0.62, 0.40, 0]} corner={0.02}><meshPhysicalMaterial color="#cfe6e2" transparent opacity={0.4} roughness={0.15} clearcoat={1} depthWrite={false} /></Slab>
        <Slab size={[0.86, 0.12, 0.34]} position={[-0.2, 1.0, 0]} corner={0.02}><meshPhysicalMaterial color="#cfe6e2" transparent opacity={0.4} roughness={0.15} clearcoat={1} depthWrite={false} /></Slab>
        <Bolts at={[[-0.62, 1.07, 0.08], [-0.62, 1.07, -0.08], [0, 1.07, 0]]} radius={0.035} height={0.03}><Metal tone="brass" /></Bolts>
        {/* Thin wires lead away from the gold. */}
        <Pipe through={[[-0.31, 0.5, 0.06], [-0.44, 0.60, 0.16], [-0.62, 0.34, 0.32], [-0.74, -0.12, 0.38]]} width={0.008}><Metal tone="copper" /></Pipe>
        <Pipe through={[[0.31, 0.5, 0.06], [0.46, 0.62, 0.14], [0.64, 0.34, 0.28], [0.72, -0.12, 0.36]]} width={0.008}><Metal tone="copper" /></Pipe>
        {[-0.74, 0.72].map((x) => <Round key={x} position={[x, -0.2, 0.37]} points={[[0, 0], [0.045, 0], [0.045, 0.07], [0.02, 0.09], [0, 0.09]]}><Metal tone="brass" /></Round>)}
      </group>
    </Turning>
  );
}
