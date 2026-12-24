import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, MeshPhysicalMaterial } from 'three';
import { Bolts, Metal, Round, Slab, threads, together, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const AT = 0.5;
const ring = (count: number, radius: number, x = 0): Vec3[] =>
  Array.from({ length: count }, (_, i) => [x, Math.cos((i / count) * Math.PI * 2) * radius, Math.sin((i / count) * Math.PI * 2) * radius]);

/** Pairs of photons leave the crystal, one to each side. Each filter lets them through or not. */
const Photons = threads({
  count: 2 * 7 * 3, points: 150, width: 0.0105, strength: 2.6,
  colour: (_, id) => (id % 2 ? '#f08a3c' : '#94d2bd'),
  path: /* glsl */ `
    float chance(float n) { return fract(sin(n * 91.7) * 4375.5); }
    vec3 path(float s, float id) {
      float side = mod(id, 2.0) * 2.0 - 1.0, k = floor(mod(id, 14.0) / 2.0), layer = floor(id / 14.0);
      float run = time * 0.16 + k / 7.0, round_ = floor(run) * 7.0 + k, t = fract(run);
      float u = (s - 0.5) * 0.36, x = 0.02 + t * 1.12 + u;
      // Real light: the two agree with the chance cos² of the angle between the filters.
      float angle = dial * 1.5708;
      bool first = chance(round_) > 0.5;
      bool passes = side < 0.0 ? first : (chance(round_ + 0.37) < pow(cos(angle), 2.0) ? first : !first);
      float behind = smoothstep(${AT.toFixed(2)} - 0.01, ${AT.toFixed(2)} + 0.01, x);
      // On the way both of a pair swing in the same, unknown direction. Behind a filter it is the filter's.
      float swing = mix(chance(round_ + 0.71) * 3.1416, side > 0.0 ? angle : 0.0, behind);
      float body = exp(-u * u / 0.0052);
      float high = sin(u * 150.0 - time * 9.0) * 0.105 * body * (1.0 - layer * 0.34);
      vTint.a = smoothstep(0.02, 0.35, body) * (layer < 0.5 ? 1.0 : 0.28) * smoothstep(0.0, 0.07, x) * smoothstep(0.98, 0.9, x) * (passes ? 1.0 : 1.0 - behind);
      return vec3(side * x, cos(swing) * high, sin(swing) * high);
    }`,
});

/** A turning mount as it stands on an optical table: a housing on a post, and in it a ring with a scale and a filter. */
function Mount({ x, turned }: { x: number; turned?: React.RefObject<Group | null> }) {
  return (
    <group position-x={x}>
      <Round rotation={[0, 0, Math.PI / 2]} points={[[0.335, -0.052], [0.43, -0.052], [0.44, -0.042], [0.44, 0.03], [0.425, 0.045], [0.35, 0.045], [0.335, 0.03], [0.335, -0.052]]}><Metal tone="black" /></Round>
      <Bolts at={ring(8, 0.392, 0.047)} radius={0.0125} height={0.016} sides={24} axis="x"><Metal tone="steel" /></Bolts>
      {/* The post and its clamp. */}
      <Round position={[0, -0.6, 0]} points={[[0, -0.2], [0.042, -0.2], [0.042, 0.21], [0, 0.21]]} segments={40}><Metal tone="steel" /></Round>
      <Round position={[0, -0.66, 0]} points={[[0.043, -0.09], [0.078, -0.09], [0.082, -0.084], [0.082, 0.07], [0.074, 0.08], [0.043, 0.08]]} segments={48}><Metal tone="black" /></Round>
      <Bolts at={[[0, -0.62, 0.1]]} radius={0.03} height={0.05} sides={20} axis="z"><Metal tone="dull" /></Bolts>
      <group ref={turned}>
        <Round rotation={[0, 0, Math.PI / 2]} points={[[0.272, -0.06], [0.327, -0.06], [0.331, -0.054], [0.331, 0.056], [0.322, 0.066], [0.284, 0.066], [0.272, 0.054], [0.272, -0.06]]}><Metal tone="brass" /></Round>
        {/* A knurled edge, and a scale with a line for every five degrees. */}
        <Bolts at={ring(110, 0.33, 0.052)} radius={0.0055} height={0.026} sides={6} axis="x"><Metal tone="brass" /></Bolts>
        {ring(72, 0.302, 0.067).map(([dx, y, z], i) => (
          <mesh key={i} position={[dx, y, z]} rotation-x={(i / 72) * Math.PI * 2}><boxGeometry args={[0.002, i % 6 ? 0.016 : 0.03, 0.0022]} /><meshBasicMaterial color="#001219" /></mesh>
        ))}
        {/* The filter: dark glass that shows which way it is turned. */}
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.274, 0.274, 0.018, 80]} />
          <meshPhysicalMaterial color="#0f4a50" transparent opacity={0.42} roughness={0.06} metalness={0} clearcoat={1} depthWrite={false} />
        </mesh>
        {Array.from({ length: 21 }, (_, i) => (i - 10) * 0.026).map((z) => (
          <mesh key={z} position={[0.011, 0, z]}><boxGeometry args={[0.0015, 2 * Math.sqrt(0.27 ** 2 - z * z), 0.0024]} /><meshBasicMaterial color="#94d2bd" transparent opacity={0.4} /></mesh>
        ))}
        {[1, -1].map((side) => (
          <mesh key={side} position={[0.02, 0.36 * side, 0]} rotation-z={side < 0 ? Math.PI : 0}><coneGeometry args={[0.024, 0.052, 4]} /><meshStandardMaterial color="#ee9b00" emissive="#ca6702" emissiveIntensity={0.7} /></mesh>
        ))}
      </group>
    </group>
  );
}

function Bench(props: ThingProps) {
  const { controls, current } = props;
  const turned = useRef<Group>(null);
  const crystal = useRef<MeshPhysicalMaterial>(null);
  useFrame(() => {
    if (turned.current) turned.current.rotation.x = (controls.current.dial * Math.PI) / 2;
    if (crystal.current) crystal.current.emissiveIntensity = current ? 1.5 + 0.35 * Math.sin(controls.current.time * 7) : 1.4;
  });
  return (
    <Turning {...props}>
      <Slab size={[2.06, 0.3, 0.07]} position={[0, -0.79, 0]} rotation={[Math.PI / 2, 0, 0]} corner={0.02}><Metal tone="black" /></Slab>
      {[-0.1, 0.1].map((z) => <Slab key={z} size={[2.02, 0.03, 0.02]} position={[0, -0.75, z]} rotation={[Math.PI / 2, 0, 0]} corner={0.004} bevel={0.004}><Metal tone="dull" /></Slab>)}
      <Mount x={-AT} />
      <Mount x={AT} turned={turned} />
      {/* The crystal in which the pairs are made. */}
      <mesh rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[0.13, 0.17, 0.13]} />
        <meshPhysicalMaterial ref={crystal} color="#c9e8db" emissive="#0a9396" transparent opacity={0.62} roughness={0.05} clearcoat={1} />
      </mesh>
      {[0.115, -0.115].map((y) => <Slab key={y} size={[0.24, 0.24, 0.05]} position={[0, y, 0]} rotation={[Math.PI / 2, 0, Math.PI / 4]} corner={0.02}><Metal tone="brass" /></Slab>)}
      <Round position={[0, -0.44, 0]} points={[[0, -0.31], [0.034, -0.31], [0.034, 0.31], [0, 0.31]]} segments={32}><Metal tone="steel" /></Round>
      <Round position={[0, -0.67, 0]} points={[[0.035, -0.08], [0.066, -0.08], [0.066, 0.06], [0.06, 0.066], [0.035, 0.066]]} segments={40}><Metal tone="black" /></Round>
      {/* What counts the photons. */}
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 1.0} rotation-y={side < 0 ? Math.PI : 0}>
          <Round rotation={[0, 0, Math.PI / 2]} points={[[0, -0.13], [0.1, -0.13], [0.108, -0.12], [0.108, 0.06], [0.098, 0.075], [0.075, 0.075], [0.066, 0.05], [0, 0.05]]} segments={64}><Metal tone="dull" /></Round>
          <mesh position-x={-0.052} rotation-y={-Math.PI / 2}><circleGeometry args={[0.066, 48]} /><meshPhysicalMaterial color="#052b33" roughness={0.03} metalness={0.2} clearcoat={1} /></mesh>
          <Round position={[0.02, -0.42, 0]} points={[[0, -0.33], [0.03, -0.33], [0.03, 0.33], [0, 0.33]]} segments={32}><Metal tone="steel" /></Round>
        </group>
      ))}
    </Turning>
  );
}

export const Filters = together(Bench, Photons);
