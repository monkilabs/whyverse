import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { MeshStandardMaterial } from 'three';
import { Bolts, clamp, Metal, PACKET, Pipe, Round, Slab, specks, threads, together, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const SIDE = -Math.PI / 2;
const around = (count: number, radius: number, y = 0): Vec3[] => Array.from({ length: count }, (_, i) => [Math.cos((i / count) * Math.PI * 2) * radius, y, Math.sin((i / count) * Math.PI * 2) * radius]);

/** A laboratory lamp with cooling fins and a lens. Turned down, its thread hardly glows. */
function Housing(props: ThingProps) {
  const { controls } = props;
  const thread = useRef<MeshStandardMaterial>(null);
  const lens = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    const { dial, time } = controls.current;
    if (thread.current) thread.current.emissiveIntensity = 1.4 + 9 * dial + Math.sin(time * 13) * 0.2;
    if (lens.current) lens.current.emissiveIntensity = 0.12 + 0.7 * dial;
  });
  return (
    <Turning {...props}>
      <group position={[-0.72, 0, 0]} rotation-z={SIDE}>
        <Round points={[[0, -0.34], [0.12, -0.34], [0.15, -0.31], [0.15, -0.02], [0.2, 0.02], [0.2, 0.2], [0.186, 0.215], [0.166, 0.215], [0.166, 0.14], [0.1, 0.02], [0, 0.02]]}><Metal tone="black" /></Round>
        {[-0.27, -0.22, -0.17, -0.12, -0.07].map((y) => <Round key={y} points={[[0.14, y - 0.009], [0.205, y - 0.009], [0.21, y], [0.205, y + 0.009], [0.14, y + 0.009]]}><Metal tone="dull" /></Round>)}
        <Round points={[[0.166, 0.19], [0.206, 0.19], [0.21, 0.2], [0.21, 0.225], [0.2, 0.235], [0.166, 0.235]]}><Metal tone="brass" /></Round>
        <Bolts at={around(6, 0.189, 0.236)} radius={0.009} height={0.012} sides={16}><Metal tone="steel" /></Bolts>
        {/* The mirror behind the thread, the thread, and the lens in front. */}
        <Round points={[[0.02, 0.03], [0.07, 0.045], [0.115, 0.08], [0.15, 0.14], [0.16, 0.19]]}><meshPhysicalMaterial color="#f0dcb0" metalness={1} roughness={0.12} side={2} /></Round>
        <Pipe through={Array.from({ length: 40 }, (_, i): Vec3 => [(i / 39 - 0.5) * 0.1, 0.1 + Math.sin(i * 1.3) * 0.011, Math.cos(i * 1.3) * 0.011])} width={0.0035} segments={240}><meshStandardMaterial ref={thread} color="#ca6702" emissive="#ffb04a" emissiveIntensity={6} /></Pipe>
        <mesh position-y={0.188} scale={[1, 0.28, 1]} renderOrder={3}>
          <sphereGeometry args={[0.164, 64, 32]} />
          <meshPhysicalMaterial ref={lens} color="#e9d8a6" emissive="#ca6702" emissiveIntensity={0.4} transparent opacity={0.22} roughness={0.03} clearcoat={1} depthWrite={false} />
        </mesh>
      </group>
      {/* The arm it stands on. */}
      <Slab size={[0.05, 0.3, 0.05]} position={[-0.84, -0.31, 0]} corner={0.01}><Metal tone="steel" /></Slab>
      <Bolts at={[[-0.84, -0.2, 0.17], [-0.84, -0.2, -0.17]]} radius={0.034} height={0.03} sides={24} axis="z"><Metal tone="brass" /></Bolts>
      <Round position={[-0.84, -0.47, 0]} points={[[0, -0.02], [0.2, -0.02], [0.206, -0.012], [0.2, 0.006], [0.06, 0.02], [0, 0.02]]}><Metal tone="black" /></Round>
    </Turning>
  );
}

/** What it sends: whole photons, always equally strong. Turned down it sends fewer of them, not weaker ones. */
const Rain = threads({
  count: 46 * 2, points: 90, width: 0.0085, strength: 2.6, colour: (_, id) => (id % 3 ? '#ffb54a' : '#ffd9a0'),
  helpers: PACKET,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float k = floor(id / 2.0), layer = mod(id, 2.0);
      float shown = smoothstep(k, k + 1.0, 1.0 + dial * dial * 46.0);
      float t = fract(time * 0.13 * (0.94 + 0.12 * chance(k)) + k * 0.6180);
      float mine = floor(time * 0.13 * (0.94 + 0.12 * chance(k)) + k * 0.6180) + k * 7.0;
      float a = chance(mine) * 6.2832, out_ = sqrt(chance(mine + 0.4));
      float x = -0.5 + t * 1.5, u = (s - 0.5) * 0.22;
      float open_ = 0.10 + 0.30 * t;
      vec3 q = packet(u, 0.11, 150.0, 0.05 * (1.0 - layer * 0.5), chance(mine + 0.2) * 3.1416);
      vTint.a = smoothstep(0.02, 0.4, body_(u, 0.11)) * (1.0 - layer * 0.7) * shown * smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.86, t);
      return vec3(x, cos(a) * out_ * open_, sin(a) * out_ * open_) + q;
    }`,
});

/** Dust in the beam makes it visible. */
const Dust = specks({
  count: 2600, make: (random) => ({ at: [random(), random(), random()], colour: '#ffc774', size: 0.006 + 0.012 * random() ** 4, strength: 0.8 }),
  move: `vec3 move(vec3 p) {
    float t = fract(p.x + time * 0.006), a = p.y * 6.2832, out_ = sqrt(p.z);
    vTint.a *= dial * dial * (1.0 - t) * smoothstep(0.0, 0.05, t) * (0.5 + 0.5 * sin(time * 2.0 + seed * 80.0));
    float open_ = 0.12 + 0.34 * t;
    return vec3(-0.5 + t * 1.5, cos(a) * out_ * open_ + 0.01 * sin(time + seed * 30.0), sin(a) * out_ * open_);
  }`,
});

export const Lamp = together(Housing, Dust, Rain);

const TURNS = 9;
const COIL = Array.from({ length: 220 }, (_, i): Vec3 => {
  const [x, a] = [(i / 219 - 0.5) * 0.98, (i / 219) * TURNS * Math.PI * 2];
  return [x, Math.cos(a) * 0.17, Math.sin(a) * 0.17];
});

/** The first laser, from 1960: a ruby rod, a flash tube around it, and a mirror at each end. */
function Ruby(props: ThingProps) {
  const { controls, current } = props;
  const ruby = useRef<MeshStandardMaterial>(null);
  const flash = useRef<MeshStandardMaterial>(null);
  useFrame(() => {
    const { poked, time } = controls.current;
    const t = current && poked < 30 ? poked : 1e6;
    // The tube flashes again and again while the laser runs.
    const on = clamp(t / 0.3) * clamp((30 - t) / 3);
    const beat = Math.exp(-((time * 2.2) % 1) * 5);
    if (flash.current) flash.current.emissiveIntensity = 0.06 + on * (1.2 + 5 * beat);
    if (ruby.current) ruby.current.emissiveIntensity = 0.25 + on * (0.9 + 1.2 * beat) * clamp(t / 2.5);
  });
  return (
    <Turning {...props}>
      <mesh rotation-z={SIDE} castShadow>
        <cylinderGeometry args={[0.062, 0.062, 1.04, 64]} />
        <meshPhysicalMaterial ref={ruby} color="#a3081f" emissive="#d01030" emissiveIntensity={0.3} roughness={0.08} clearcoat={1} transparent opacity={0.72} />
      </mesh>
      <Pipe through={COIL} width={0.017} segments={620}><meshPhysicalMaterial ref={flash} color="#dfeee8" emissive="#cfeee6" emissiveIntensity={0.1} roughness={0.05} clearcoat={1} transparent opacity={0.55} /></Pipe>
      {/* Half of the polished shell that throws the flash back on the rod. */}
      <mesh rotation={[0, 0, SIDE]} receiveShadow castShadow>
        <cylinderGeometry args={[0.27, 0.27, 1.12, 96, 1, true, Math.PI * 0.46, Math.PI * 1.06]} />
        <Metal tone="steel" side={2} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.6} rotation-z={SIDE}>
          <Round points={[[0.075, -0.035], [0.29, -0.035], [0.3, -0.025], [0.3, 0.025], [0.29, 0.035], [0.075, 0.035], [0.075, -0.035]]}><Metal tone="black" /></Round>
          <Bolts at={around(6, 0.255, side * 0.036)} radius={0.016} height={0.014} sides={6}><Metal tone="brass" /></Bolts>
          {/* The mirrors. The one on the right lets a little through. */}
          <Round position={[0, side * 0.12, 0]} points={[[0.095, -0.03], [0.135, -0.03], [0.14, -0.024], [0.14, 0.024], [0.135, 0.03], [0.095, 0.03], [0.095, -0.03]]}><Metal tone="brass" /></Round>
          <mesh position-y={side * 0.12}><cylinderGeometry args={[0.096, 0.096, 0.02, 64]} /><meshPhysicalMaterial color={side < 0 ? '#e8f2ee' : '#bfe0d6'} metalness={side < 0 ? 1 : 0.4} roughness={0.03} transparent opacity={side < 0 ? 1 : 0.45} /></mesh>
          <Bolts at={around(3, 0.118, side * 0.155)} radius={0.009} height={0.03} sides={16}><Metal tone="steel" /></Bolts>
        </group>
      ))}
      {[-0.6, 0.6].map((x) => <Slab key={x} size={[0.07, 0.2, 0.3]} position={[x, -0.36, 0]} corner={0.01}><Metal tone="dull" /></Slab>)}
      <Slab size={[1.7, 0.36, 0.05]} position={[0, -0.47, 0]} rotation={[Math.PI / 2, 0, 0]} corner={0.03}><Metal tone="black" /></Slab>
      <Bolts at={[[-0.78, -0.44, 0.13], [0.78, -0.44, 0.13], [-0.78, -0.44, -0.13], [0.78, -0.44, -0.13]]} radius={0.02} height={0.02} sides={6}><Metal tone="steel" /></Bolts>
      {/* The wires that feed the tube. */}
      <Pipe through={[[-0.49, 0.17, 0], [-0.5, 0.27, 0.02], [-0.44, 0.36, 0.05], [-0.3, 0.38, 0.0], [-0.24, 0.3, -0.2], [-0.24, -0.1, -0.33], [-0.24, -0.44, -0.22]]} width={0.011}><meshStandardMaterial color="#bb3e03" roughness={0.5} /></Pipe>
      <Pipe through={[[0.49, 0.17, 0], [0.5, 0.27, 0.02], [0.44, 0.36, 0.05], [0.3, 0.38, 0.0], [0.24, 0.3, -0.2], [0.24, -0.1, -0.33], [0.24, -0.44, -0.22]]} width={0.011}><meshStandardMaterial color="#0f2a30" roughness={0.5} /></Pipe>
    </Turning>
  );
}

/** Waves in step: every crest at the same place in every row. One photon wakes the next. */
const Beam = threads({
  count: 40, points: 240, width: 0.0055, strength: 2.3, colour: '#ff2a3c',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float t = poked < 30.0 ? poked : 0.0;
      float on = smoothstep(0.4, 4.2, t) * smoothstep(30.0, 27.0, t);
      float a = id * 2.39996, out_ = sqrt((id + 0.5) / 40.0) * 0.047;
      float x = mix(-0.72, 1.5, s);
      float lit = smoothstep(id / 40.0, id / 40.0 + 0.12, on);
      // Before that, atoms send their light in any direction and never together.
      float order = smoothstep(0.1, 0.55, on);
      float y = sin(x * 60.0 - time * 14.0 + (1.0 - order) * luck.x * 40.0) * 0.009;
      vTint.a = lit * (x > 0.7 ? 0.85 * smoothstep(1.5, 1.0, x) : 0.5) * (0.6 + 0.4 * sin(x * 60.0 - time * 14.0));
      vTint.rgb = mix(vTint.rgb, vec3(1.0, 0.62, 0.55), step(id, 5.0) * on);
      return vec3(x, cos(a) * out_ + y, sin(a) * out_);
    }`,
});

export const Laser = together(Ruby, Beam);
