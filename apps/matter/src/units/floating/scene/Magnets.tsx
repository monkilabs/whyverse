import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, MeshPhysicalMaterial } from 'three';
import { clamp, ease, Metal, Pipe, Round, Slab, threads, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const CIRCLE: Vec3[] = Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * 0.68, 0, Math.sin((i / 24) * Math.PI * 2) * 0.68]);

/** A ring of metal, see-through, so that the current in it shows. Ice grows on it in the cold. */
export function Ring(props: ThingProps) {
  const skin = useRef<MeshPhysicalMaterial>(null);
  useFrame(() => { const { dial } = props.controls.current; skin.current?.emissive.setRGB(0.35 * (1 - dial) ** 3, 0.08 * (1 - dial) ** 3, 0.02); });
  return (
    <Turning {...props} spin={0.4}>
      <Pipe through={CIRCLE} width={0.135} segments={160} closed><meshPhysicalMaterial ref={skin} color="#a9c6cc" transparent opacity={0.24} roughness={0.12} metalness={0.4} clearcoat={1} depthWrite={false} /></Pipe>
    </Turning>
  );
}

const Block = ({ size }: { size: number }) => (
  <group>
    <Slab size={[size, size * 0.62, size]} position={[-size / 2, 0, 0]} corner={size * 0.06} bevel={size * 0.04}><Metal color="#5fb8a6" metalness={0.4} roughness={0.3} /></Slab>
    <Slab size={[size, size * 0.62, size]} position={[size / 2, 0, 0]} corner={size * 0.06} bevel={size * 0.04}><Metal color="#b8452f" metalness={0.4} roughness={0.3} /></Slab>
  </group>
);

/** The field of the magnet has to go around the puck while that is cold. */
const Field = threads({
  count: 60, points: 80, width: 0.004, strength: 1.3, colour: '#94d2bd',
  path: `vec3 path(float s, float id) {
    float ring = mod(id, 5.0), turn = floor(id / 5.0) / 12.0 * 6.2832 + 0.26, size = 0.26 + ring * 0.17, a = mix(0.12, 3.02, s), r = size * sin(a) * sin(a);
    float cold = 1.0 - smoothstep(0.62, 0.86, dial), up = mix(-0.115, 0.17, cold);
    vec3 p = vec3(-cos(a) * (r + 0.13), r * sin(a) * cos(turn), r * sin(a) * sin(turn)); p.y += up;
    // Nothing gets into the puck, so the lines lie flat on top of it.
    float floor_ = -0.215 + 0.010 * ring; float inside = smoothstep(0.62, 0.52, length(p.xz));
    float over = (p.y - floor_) / 0.045; p.y = mix(p.y, over > 12.0 ? p.y : floor_ + 0.045 * log(1.0 + exp(max(over, -20.0))), cold * inside);
    float run = fract(s * 1.6 - time * 0.2 + luck.x); vTint.a = (0.14 + 0.7 * pow(run, 6.0)) * (1.0 - ring * 0.12) * smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.95, s);
    return p;
  }`,
});

/** A small magnet over a black puck in a dish of cold. It sinks when the puck gets too warm. */
export function Levitation(props: ThingProps) {
  const [magnet, field] = [useRef<Group>(null), useRef<Group>(null)];
  useFrame(() => {
    const { dial, time } = props.controls.current;
    const holds = 1 - ease(clamp((dial - 0.62) / 0.24));
    magnet.current?.position.setY(-0.145 + holds * (0.31 + 0.012 * Math.sin(time * 1.3)));
    magnet.current?.rotation.set(0.05 * holds * Math.sin(time * 0.9), time * 0.35 * (holds > 0.02 ? 1 : 0), 0.05 * holds * Math.cos(time * 1.1));
    field.current?.rotation.set(0, time * 0.35 * (holds > 0.02 ? 1 : 0), 0);
  });
  return (
    <Turning {...props}>
      <Round points={[[0, -0.50], [0.62, -0.50], [0.68, -0.44], [0.70, -0.26], [0.735, -0.25], [0.735, -0.23], [0.67, -0.23], [0.655, -0.40], [0, -0.42]]}><meshPhysicalMaterial color="#dfe9e6" roughness={0.35} clearcoat={0.8} side={2} /></Round>
      <Round position={[0, -0.32, 0]} points={[[0, -0.09], [0.44, -0.09], [0.46, -0.07], [0.46, 0.07], [0.44, 0.09], [0, 0.09]]}><meshPhysicalMaterial color="#10191c" roughness={0.42} metalness={0.2} clearcoat={0.35} /></Round>
      <group ref={field}><Field {...props} /></group>
      <group ref={magnet}><Block size={0.17} /></group>
    </Turning>
  );
}

/** Four materials and how many degrees each stands. The dial runs from 2 to 40 degrees, evenly in the logarithm. */
const RUNNERS = [{ limit: 4.2, tone: '#c9d3d3', rough: 0.12 }, { limit: 7.2, tone: '#6f7c80', rough: 0.45 }, { limit: 9.2, tone: '#8fb4c4', rough: 0.25 }, { limit: 30, tone: '#141d20', rough: 0.55 }];
export function Race(props: ThingProps) {
  const magnets = useRef<(Group | null)[]>([]);
  const mercury = useRef<Group>(null);
  useFrame(() => {
    const { dial, time } = props.controls.current;
    const kelvin = 2 * 20 ** dial;
    RUNNERS.forEach(({ limit }, i) => {
      const holds = 1 - ease(clamp((kelvin / limit - 0.97) / 0.10));
      magnets.current[i]?.position.setY(0.075 + holds * (0.24 + 0.01 * Math.sin(time * 1.4 + i)));
      magnets.current[i]?.rotation.set(0, i * 0.7 + time * 0.3 * holds, 0);
    });
    mercury.current?.scale.set(0.055, 0.03 + 0.62 * dial, 0.055);
  });
  return (
    <Turning {...props}>
      {RUNNERS.map(({ limit, tone, rough }, i) => (
        <group key={limit} position={[-0.86 + i * 0.5, -0.42 + i * 0.17, 0]}>
          <Slab size={[0.44, 0.3 + i * 0.17, 0.46]} position={[0, -0.05 - (0.3 + i * 0.17) / 2, 0]} corner={0.02}><meshPhysicalMaterial color="#0b3a45" roughness={0.35} clearcoat={0.6} /></Slab>
          <Round position={[0, 0, 0]} points={[[0, -0.045], [0.17, -0.045], [0.18, -0.03], [0.18, 0.025], [0.17, 0.04], [0, 0.04]]}><Metal color={tone} roughness={rough} metalness={i === 3 ? 0.1 : 0.95} /></Round>
          <group ref={(group) => { magnets.current[i] = group; }}><Block size={0.10} /></group>
        </group>
      ))}
      {/* A thermometer beside them. */}
      <group position={[1.08, -0.62, 0]}>
        <mesh><sphereGeometry args={[0.075, 32, 20]} /><meshPhysicalMaterial color="#e0502c" emissive="#a02a10" emissiveIntensity={0.7} roughness={0.2} clearcoat={1} /></mesh>
        <group ref={mercury}><mesh position={[0, 1, 0]}><cylinderGeometry args={[0.5, 0.5, 2, 24]} /><meshPhysicalMaterial color="#e0502c" emissive="#a02a10" emissiveIntensity={0.7} roughness={0.2} /></mesh></group>
        <Round points={[[0.095, -0.02], [0.05, 0.06], [0.05, 1.38], [0.0, 1.43]]}><meshPhysicalMaterial color="#dff3f5" transparent opacity={0.22} roughness={0.05} clearcoat={1} depthWrite={false} side={2} /></Round>
      </group>
    </Turning>
  );
}
