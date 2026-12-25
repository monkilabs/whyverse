import { Bolts, Metal, Pipe, Round } from '@stage/things';
import type { Vec3 } from '@stage';

const ring = (radius: number, thick: number, high: number): [number, number][] => [[radius - thick, -high], [radius + thick, -high], [radius + thick, high], [radius - thick, high], [radius - thick, -high]];
const around = (count: number, radius: number, y: number): Vec3[] => Array.from({ length: count }, (_, i) => [Math.cos((i / count) * Math.PI * 2) * radius, y, Math.sin((i / count) * Math.PI * 2) * radius]);
const LONG = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ((i + 0.5) / 8) * Math.PI * 2);

/** A tall bottle of magnets: copper coils one above the other, and in the middle a tube with nothing in it. */
export function Bottle() {
  return (
    <group>
      {[-0.42, -0.21, 0, 0.21, 0.42].map((y) => (
        <Round key={y} position={[0, y, 0]} points={ring(0.41, 0.045, 0.026)}><Metal tone="copper" /></Round>
      ))}
      {/* Eight straight wires between the coils keep the cloud from the sides. */}
      {LONG.map((turn) => <Pipe key={turn} through={[[Math.cos(turn) * 0.33, -0.56, Math.sin(turn) * 0.33], [Math.cos(turn) * 0.33, 0, Math.sin(turn) * 0.33], [Math.cos(turn) * 0.33, 0.56, Math.sin(turn) * 0.33]]} width={0.011} segments={4}><Metal tone="gold" /></Pipe>)}
      {[-0.66, 0.66].map((y) => (
        <group key={y}>
          <Round position={[0, y, 0]} points={[[0, -0.04], [0.5, -0.04], [0.53, -0.02], [0.53, 0.02], [0.5, 0.04], [0, 0.04]]}><Metal tone="steel" /></Round>
          <Bolts at={around(16, 0.46, y + 0.046)} radius={0.021} height={0.02}><Metal tone="dull" /></Bolts>
        </group>
      ))}
      <Round position={[0, 0.76, 0]} points={[[0, -0.06], [0.15, -0.06], [0.15, 0.1], [0.2, 0.1], [0.2, 0.14], [0, 0.14]]}><Metal tone="dull" /></Round>
      <Round points={[[0.26, -0.62], [0.26, 0.62]]}><meshPhysicalMaterial color="#bfe6ea" transparent opacity={0.07} roughness={0.05} metalness={0} depthWrite={false} side={2} /></Round>
    </group>
  );
}

/** A flat round chamber with a glass front, as in the first half of the last century. */
export function Chamber() {
  return (
    <group rotation-x={Math.PI / 2}>
      <Round points={ring(1.0, 0.05, 0.075)}><Metal tone="brass" /></Round>
      <Round points={ring(1.075, 0.026, 0.045)}><Metal tone="black" /></Round>
      <Bolts at={around(20, 1.0, 0.08)} radius={0.02} height={0.018}><Metal tone="steel" /></Bolts>
      <Round position={[0, -0.07, 0]} points={[[0, 0], [0.95, 0]]}><meshPhysicalMaterial color="#041d24" roughness={0.35} metalness={0.2} side={2} /></Round>
    </group>
  );
}
