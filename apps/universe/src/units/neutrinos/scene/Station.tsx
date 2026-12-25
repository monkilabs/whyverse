import { Metal, Round, Slab } from '@stage/things';

/** The snow above the ice, with the small house where all the cables meet. */
export function Station() {
  return (
    <group position-y={0.86}>
      <Round points={[[0, 0.012], [0.76, 0.01], [0.78, 0], [0.76, -0.012], [0, -0.012]]}><meshPhysicalMaterial color="#dfeef0" roughness={0.75} emissive="#a9cdd2" emissiveIntensity={0.5} transparent opacity={0.13} depthWrite={false} /></Round>
      <group position={[0, 0.06, 0]}>
        <Slab size={[0.15, 0.06, 0.09]} position={[0, 0.02, 0]} corner={0.004} bevel={0.003}><Metal tone="dull" /></Slab>
        <Round position={[-0.105, -0.045, 0]} points={[[0, 0], [0.028, 0], [0.028, 0.13], [0.018, 0.145], [0, 0.145]]}><Metal tone="steel" /></Round>
        <Round position={[0.105, -0.045, 0]} points={[[0, 0], [0.028, 0], [0.028, 0.13], [0.018, 0.145], [0, 0.145]]}><Metal tone="steel" /></Round>
      </group>
    </group>
  );
}
