import { Metal, Pipe, Slab, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

/** The crystal of an LED, cut open: two layers that touch, and a metal contact on each. */
export function Diode(props: ThingProps) {
  const glass = { transparent: true, depthWrite: false, roughness: 0.12, clearcoat: 1 } as const;
  return (
    <Turning {...props}>
      <Slab size={[1.62, 0.46, 0.82]} position={[0, 0.26, 0]} corner={0.02}><meshPhysicalMaterial color="#2f8f9f" {...glass} opacity={0.24} /></Slab>
      <Slab size={[1.62, 0.44, 0.82]} position={[0, -0.27, 0]} corner={0.02}><meshPhysicalMaterial color="#b0563c" {...glass} opacity={0.26} /></Slab>
      <Slab size={[1.62, 0.05, 0.82]} position={[0, 0, 0]} corner={0.01} bevel={0.004}><meshPhysicalMaterial color="#7fdcff" emissive="#2f8fd8" emissiveIntensity={0.8} transparent opacity={0.5} depthWrite={false} /></Slab>
      <Slab size={[1.74, 0.07, 0.94]} position={[0, -0.54, 0]} corner={0.03}><Metal tone="gold" /></Slab>
      <Slab size={[0.24, 0.05, 0.82]} position={[-0.66, 0.51, 0]} corner={0.02}><Metal tone="gold" /></Slab>
      <Pipe through={[[-0.66, 0.53, 0], [-0.70, 0.74, 0.03], [-0.92, 0.80, 0.08], [-1.08, 0.40, 0.14], [-1.10, -0.5, 0.18]]} width={0.018}><Metal tone="gold" /></Pipe>
    </Turning>
  );
}
