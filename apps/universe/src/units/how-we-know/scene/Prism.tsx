import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Bolts, Metal, Round, Slab, threads } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

/** The colours of light by wavelength, 0 at violet and 1 at red. */
export const RAINBOW = /* glsl */ `
  vec3 rainbow(float x) {
    x = clamp(x, 0.0, 1.0);
    vec3 c = mix(vec3(0.35, 0.0, 0.9), vec3(0.0, 0.25, 1.0), smoothstep(0.0, 0.2, x));
    c = mix(c, vec3(0.0, 0.85, 0.75), smoothstep(0.2, 0.38, x));
    c = mix(c, vec3(0.1, 0.95, 0.1), smoothstep(0.36, 0.5, x));
    c = mix(c, vec3(1.0, 0.9, 0.0), smoothstep(0.5, 0.64, x));
    c = mix(c, vec3(1.0, 0.42, 0.0), smoothstep(0.64, 0.78, x));
    return mix(c, vec3(0.95, 0.03, 0.02), smoothstep(0.78, 0.95, x));
  }
`;

/** Each thread is one colour. In the white beam all of them run together, in the glass they begin to part. */
const Rays = threads({
  count: 420, points: 120, width: 0.0052, strength: 1.5, colour: '#ffffff',
  helpers: RAINBOW,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float x = id / 419.0, tip = (dial - 0.5) * 0.35, wide_ = 0.10 + dial * 0.52;
      // Where the light enters and leaves the turned glass.
      vec2 in_ = vec2(-0.20, 0.04), out_ = vec2(0.205, 0.055);
      in_ = mat2(cos(tip), sin(tip), -sin(tip), cos(tip)) * in_; out_ = mat2(cos(tip), sin(tip), -sin(tip), cos(tip)) * out_;
      float deep = (luck.x - 0.5) * 0.30, off = (luck.y - 0.5) * 0.022;
      out_.y += (x - 0.5) * 0.03 * (0.3 + dial);
      vec2 from = in_ + vec2(-1.05, -0.26);
      float a = 0.18 - tip * 0.25; a = -a + (x - 0.5) * wide_;
      vec2 to = out_ + vec2(cos(a), sin(a)) * 1.15;
      vec2 at = s < 0.4 ? mix(from, in_, s / 0.4) : s < 0.55 ? mix(in_, out_, (s - 0.4) / 0.15) : mix(out_, to, (s - 0.55) / 0.45);
      float apart = smoothstep(0.38, 0.62, s);
      vTint.rgb = mix(vec3(1.0, 0.95, 0.86), rainbow(x), apart);
      float run = 0.75 + 0.25 * sin(s * 90.0 - time * 7.0 + luck.z * 6.0);
      vTint.a = mix(0.035, 0.42 / (0.55 + dial), apart) * run * smoothstep(0.0, 0.12, s) * smoothstep(1.0, 0.82, s);
      return vec3(at.x, at.y + off * (1.0 - apart), deep);
    }`,
});

const CORNERS: Vec3[] = [0, 1, 2].map((i): Vec3 => [Math.sin((i / 3) * Math.PI * 2) * 0.37, Math.cos((i / 3) * Math.PI * 2) * 0.37, 0]);

/** A glass prism on a turning stand. The dial turns it, and the colours spread. */
export function Prism(props: ThingProps) {
  const { controls } = props;
  const all = useRef<Group>(null);
  const glass = useRef<Group>(null);
  useFrame(() => {
    const { dial, turned } = controls.current;
    if (glass.current) glass.current.rotation.z = (dial - 0.5) * 0.35;
    if (props.current && turned !== 0 && all.current) {
      // Only so far that the light can still be seen from the side.
      all.current.rotation.y = Math.max(-0.9, Math.min(0.9, all.current.rotation.y + turned));
      controls.current.turned = 0;
    }
  });
  return (
    <group ref={all}>
      <Rays {...props} />
      <group ref={glass}>
        <mesh rotation-x={Math.PI / 2} rotation-y={Math.PI} renderOrder={4}>
          <cylinderGeometry args={[0.46, 0.46, 0.52, 3]} />
          <meshPhysicalMaterial color="#bfe6dc" transparent opacity={0.2} roughness={0.02} metalness={0} clearcoat={1} depthWrite={false} side={2} flatShading envMapIntensity={2.2} />
        </mesh>
        {/* Its polished edges catch the light. */}
        {CORNERS.map(([x, y], i) => {
          const [nx, ny] = CORNERS[(i + 1) % 3] as Vec3;
          const [k, tilt] = [1.235, Math.atan2(ny - y, nx - x)];
          return (
            <group key={i}>
              <mesh position={[x * k, y * k, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.005, 0.005, 0.52, 10]} /><meshPhysicalMaterial color="#dff5ee" emissive="#94d2bd" emissiveIntensity={0.55} roughness={0.05} /></mesh>
              {[-0.26, 0.26].map((z) => <mesh key={z} position={[((x + nx) / 2) * k, ((y + ny) / 2) * k, z]} rotation-z={tilt + Math.PI / 2}><cylinderGeometry args={[0.0045, 0.0045, 0.79, 10]} /><meshPhysicalMaterial color="#dff5ee" emissive="#94d2bd" emissiveIntensity={0.45} roughness={0.05} /></mesh>)}
            </group>
          );
        })}
        <Slab size={[0.72, 0.62, 0.035]} position={[0, -0.255, 0]} rotation={[Math.PI / 2, 0, 0]} corner={0.03}><Metal tone="black" /></Slab>
        <Bolts at={[[-0.31, -0.235, 0.26], [0.31, -0.235, 0.26], [-0.31, -0.235, -0.26], [0.31, -0.235, -0.26]]} radius={0.018} height={0.016} sides={20}><Metal tone="brass" /></Bolts>
      </group>
      <Round position={[0, -0.42, 0]} points={[[0, 0.13], [0.06, 0.13], [0.075, 0.12], [0.075, 0.05], [0.04, 0.04], [0.04, -0.17], [0, -0.17]]} segments={56}><Metal tone="brass" /></Round>
      <Round position={[0, -0.6, 0]} points={[[0, 0.03], [0.26, 0.03], [0.28, 0.015], [0.28, -0.03], [0, -0.03]]}><Metal tone="black" /></Round>
      {/* The slit through which the light comes in. */}
      <group position={[-1.12, -0.18, 0]} rotation-z={0.24}>
        <Slab size={[0.03, 0.42, 0.44]} holes={[]} position={[-0.03, 0.235, 0]} corner={0.004}><Metal tone="black" /></Slab>
        <Slab size={[0.03, 0.34, 0.44]} position={[-0.03, -0.19, 0]} corner={0.004}><Metal tone="black" /></Slab>
      </group>
    </group>
  );
}
