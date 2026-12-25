import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { MeshBasicMaterial } from 'three';
import { Metal, Slab, specks, together, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

const OPEN = 'float open_() { return smoothstep(0.42, 0.72, dial); }';

/** Electrons wait on the left. When the gate has enough voltage, a thin channel opens under it. */
const Electrons = specks({
  count: 620, noise: true,
  make: (random, i) => ({ at: [random(), random(), random() * 2 - 1], colour: i % 5 ? '#5fb4ff' : '#cfe9ff', size: 0.036 + random() * 0.018, strength: 1.15 }),
  move: `${OPEN} vec3 move(vec3 p) {
    float o = open_(), z = p.z * 0.40, wait_ = step(seed, 0.42);
    vec3 jig = (vec3(noise(p * 40.0 + time), noise(p * 40.0 + 9.0 + time), noise(p * 40.0 + 21.0 - time)) - 0.5) * 0.09;
    // Those that wait: a crowd in the source, and a thinner one in the drain.
    float left_ = step(p.x, 0.74), home = left_ > 0.5 ? -0.95 + p.x * 0.50 : 0.60 + (p.x - 0.74) * 1.3;
    vec3 stay = vec3(home, -0.13 - p.y * 0.13, z) + jig;
    // Those that go.
    float t = fract(p.x + time * (0.16 + 0.10 * p.y)), x = -0.78 + t * 1.56;
    float dive = -0.10 - 0.035 * p.y - 0.05 * smoothstep(0.42, 0.62, abs(x));
    vec3 go = vec3(x, dive, z) + jig * 0.3;
    // Closed: they come up to the gate and turn back.
    float try_ = -0.62 + 0.20 * sin(time * (0.5 + p.y) + p.x * 40.0) * (0.6 + dial);
    go = mix(vec3(min(try_, -0.40), -0.12 - 0.05 * p.y, z) + jig * 0.5, go, o);
    vTint.a *= wait_ > 0.5 ? 0.9 : mix(0.55, 1.0, o);
    return wait_ > 0.5 ? stay : go;
  }`,
});

function Body(props: ThingProps) {
  const [field, plate] = [useRef<MeshBasicMaterial>(null), useRef<MeshBasicMaterial>(null)];
  useFrame(() => {
    const { dial } = props.controls.current;
    if (field.current) field.current.opacity = 0.05 + 0.34 * dial;
    if (plate.current) plate.current.opacity = 0.15 + 0.85 * dial;
  });
  const glass = { transparent: true, depthWrite: false, roughness: 0.15 } as const;
  return (
    <Turning {...props}>
      {/* The crystal, cut open, with two richer regions in it. */}
      <Slab size={[2.0, 0.5, 0.92]} position={[0, -0.36, 0]} corner={0.015}><meshPhysicalMaterial color="#1c4f5b" {...glass} opacity={0.42} /></Slab>
      <Slab size={[2.04, 0.05, 0.96]} position={[0, -0.63, 0]} corner={0.015}><Metal tone="black" /></Slab>
      {[-0.7, 0.7].map((x) => (
        <group key={x}>
          <Slab size={[0.56, 0.19, 0.9]} position={[x, -0.205, 0]} corner={0.05}><meshPhysicalMaterial color="#2f8f98" {...glass} opacity={0.5} /></Slab>
          <Slab size={[0.3, 0.2, 0.7]} position={[x, 0.0, 0]} corner={0.02}><Metal tone="copper" /></Slab>
          <Slab size={[0.42, 0.07, 0.8]} position={[x, 0.13, 0]} corner={0.02}><Metal tone="copper" /></Slab>
        </group>
      ))}
      {/* A thin skin of glass, and the gate on top of it. It touches nothing. */}
      <Slab size={[0.86, 0.035, 0.86]} position={[0, -0.08, 0]} corner={0.01}><meshPhysicalMaterial color="#dff3f5" {...glass} opacity={0.5} /></Slab>
      <Slab size={[0.76, 0.16, 0.8]} position={[0, 0.03, 0]} corner={0.02}><Metal tone="gold" /></Slab>
      <Slab size={[0.3, 0.2, 0.3]} position={[0, 0.2, 0]} corner={0.02}><Metal tone="gold" /></Slab>
      <mesh position={[0, 0.115, 0.405]}><planeGeometry args={[0.7, 0.02]} /><meshBasicMaterial ref={plate} color="#ffd48a" transparent toneMapped={false} /></mesh>
      <mesh position={[0, -0.17, 0]}><boxGeometry args={[0.8, 0.13, 0.84]} /><meshBasicMaterial ref={field} color="#ffc070" transparent depthWrite={false} /></mesh>
    </Turning>
  );
}
export const Tap = together(Body, Electrons);
