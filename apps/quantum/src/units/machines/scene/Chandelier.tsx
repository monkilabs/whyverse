import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { MeshStandardMaterial } from 'three';
import { Bolts, Metal, Pipe, Round, threads, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const TURN = Math.PI * 2;
/** Plates from warm (top) to nearly the coldest there is (bottom). */
const PLATES = [{ y: 0.86, r: 0.60, t: 0.026 }, { y: 0.50, r: 0.52, t: 0.03 }, { y: 0.17, r: 0.45, t: 0.03 }, { y: -0.13, r: 0.38, t: 0.026 }, { y: -0.39, r: 0.32, t: 0.026 }] as const;
const WIRES = 18;
const ring = (count: number, radius: number, y: number, from = 0): Vec3[] => Array.from({ length: count }, (_, i) => [Math.cos(from + (i / count) * TURN) * radius, y, Math.sin(from + (i / count) * TURN) * radius]);

/** A cable from one plate to the next, with a loop in it so that it can shrink in the cold, and with a small box half way. */
function Cable({ from, to, angle, tone }: { from: (typeof PLATES)[number]; to: (typeof PLATES)[number]; angle: number; tone: 'steel' | 'gold' | 'copper' }) {
  const [through, box] = useMemo(() => {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const at = (r: number, y: number, side = 0): Vec3 => [c * r - s * side, y, s * r + c * side];
    const [r, top, low] = [to.r * 0.8, from.y - from.t / 2, to.y + to.t / 2];
    const middle = top - (top - low) * 0.42;
    const loop = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TURN; return at(r + 0.012 * (i / 12 - 0.5), middle + Math.cos(a) * 0.042, Math.sin(a) * 0.042); });
    return [[at(r, top), at(r, top - 0.045), ...loop, at(r, low + 0.075), at(r, low)] as Vec3[], at(r, low + 0.045)];
  }, [from, to, angle]);
  return (
    <>
      <Pipe through={through} width={0.0062} segments={90}><Metal tone={tone} /></Pipe>
      <mesh position={box} rotation-y={-angle} castShadow><boxGeometry args={[0.026, 0.05, 0.026]} /><Metal tone="brass" /></mesh>
    </>
  );
}

/** Signals run down the cables, and answers come back up. */
const Signals = threads({
  count: WIRES * 4, points: 30, width: 0.009, strength: 3.4, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float k = mod(id, ${WIRES}.0), layer = floor(id / ${WIRES}.0), a = k / ${WIRES}.0 * 6.28318;
      float busy = poked < 8.0 ? min(1.0, poked * 2.0) * min(1.0, 8.0 - poked) : 0.0;
      bool up = mod(k, 2.0) > 0.5;
      float t = fract(time * 0.34 + luck.x + layer * 0.25), y = up ? mix(-0.40, 0.84, t) : mix(0.84, -0.40, t);
      y += (up ? -1.0 : 1.0) * (1.0 - s) * 0.09;
      float r = y > 0.50 ? 0.52 : y > 0.17 ? 0.45 : y > -0.13 ? 0.38 : 0.32;
      if (up) vTint.rgb = vec3(1.0, 0.6, 0.22);
      vTint.a = s * (0.12 + busy * 0.95) * step(luck.y, 0.35 + busy);
      return vec3(cos(a) * (r * 0.8 + 0.012), y, sin(a) * (r * 0.8 + 0.012));
    }`,
});

/** A dilution refrigerator without its cans: this is what a quantum computer looks like inside. */
export function Chandelier(props: ThingProps) {
  const { controls, current } = props;
  const lamp = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    const { poked, time } = controls.current;
    const busy = current && poked < 8 ? Math.min(1, poked * 2) * Math.min(1, 8 - poked) : 0;
    if (lamp.current) lamp.current.emissiveIntensity = 0.6 + busy * (3 + 1.6 * Math.sin(time * 14));
  });
  return (
    <Turning {...props}>
      {PLATES.map(({ y, r, t }, i) => (
        <group key={y} position-y={y}>
          <Round points={[[0, t / 2], [r - 0.006, t / 2], [r, t / 2 - 0.005], [r, -t / 2 + 0.005], [r - 0.006, -t / 2], [0, -t / 2]]} segments={120}><Metal tone="gold" /></Round>
          {/* Screws around the edge, and lids over the openings nobody needs. */}
          <Bolts at={ring(30, r - 0.026, 0)} radius={0.0078} height={t + 0.012} sides={6}><Metal tone="steel" /></Bolts>
          <Bolts at={ring(WIRES, (PLATES[i + 1]?.r ?? 0.3) * 0.8, 0)} radius={0.016} height={t + 0.02} sides={6}><Metal tone="brass" /></Bolts>
          <Bolts at={ring(7, r * 0.42, 0, i)} radius={0.034} height={t + 0.012} sides={32}><Metal tone="gold" /></Bolts>
        </group>
      ))}
      {/* Rods between the plates: steel, because it hardly carries any heat. */}
      {PLATES.slice(1).map((to, i) => {
        const from = PLATES[i]!;
        const long = from.y - to.y - (from.t + to.t) / 2;
        return (
          <group key={to.y} position-y={(from.y - from.t / 2 + to.y + to.t / 2) / 2}>
            <Bolts at={ring(3, to.r * 0.93, 0, i * 0.5 + 0.17)} radius={0.0125} height={long} sides={20}><Metal tone="steel" /></Bolts>
            {[1, -1].map((side) => <Bolts key={side} at={ring(3, to.r * 0.93, (side * (long - 0.022)) / 2, i * 0.5 + 0.17)} radius={0.021} height={0.022} sides={6}><Metal tone="brass" /></Bolts>)}
          </group>
        );
      })}
      {PLATES.slice(1).flatMap((to, i) => Array.from({ length: WIRES }, (_, k) => <Cable key={`${i},${k}`} from={PLATES[i]!} to={to} angle={(k / WIRES) * TURN} tone={i < 1 ? 'steel' : k % 3 ? 'gold' : 'copper'} />))}
      {/* In the middle: the pipes and pots of the refrigerator. */}
      <Round position={[0, 0.68, 0]} points={[[0, -0.16], [0.085, -0.16], [0.085, 0.16], [0, 0.16]]} segments={64}><Metal tone="steel" /></Round>
      <Round position={[0, 0.335, 0]} points={[[0, -0.15], [0.05, -0.15], [0.1, -0.12], [0.1, 0.05], [0.05, 0.08], [0.05, 0.15], [0, 0.15]]} segments={64}><Metal tone="copper" /></Round>
      <Pipe through={Array.from({ length: 80 }, (_, k): Vec3 => [Math.cos(k * 0.42) * 0.1, 0.13 - k * 0.0028, Math.sin(k * 0.42) * 0.1])} width={0.0085} segments={420}><Metal tone="copper" /></Pipe>
      <Round position={[0, -0.255, 0]} points={[[0, -0.12], [0.09, -0.12], [0.1, -0.11], [0.1, 0.05], [0.06, 0.08], [0.02, 0.08], [0.02, 0.12], [0, 0.12]]} segments={64}><Metal tone="gold" /></Round>
      {/* The can with the chip, at the very bottom. */}
      <Round position={[0, -0.66, 0]} points={[[0, 0.255], [0.05, 0.255], [0.05, 0.2], [0.15, 0.2], [0.158, 0.192], [0.158, 0.165], [0.13, 0.16], [0.13, -0.19], [0.12, -0.2], [0, -0.2]]} segments={96}><Metal tone="gold" /></Round>
      <Bolts at={ring(12, 0.144, -0.45)} radius={0.008} height={0.02} sides={6}><Metal tone="steel" /></Bolts>
      {[-0.56, -0.74].map((y) => <mesh key={y} position-y={y} rotation-x={TURN / 4}><torusGeometry args={[0.131, 0.004, 10, 96]} /><Metal tone="brass" /></mesh>)}
      <Round position={[0, -0.875, 0]} points={[[0, 0.02], [0.1, 0.02], [0.1, -0.02], [0.085, -0.035], [0, -0.035]]} segments={64}><meshStandardMaterial ref={lamp} color="#0a9396" emissive="#2fc8b8" roughness={0.3} /></Round>
      <Signals {...props} />
    </Turning>
  );
}
