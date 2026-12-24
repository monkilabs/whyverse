import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Bolts, carved, Metal, pulse, Round, Slab, together, Turning, volume } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

/** Every other look finds it awake. It looks like chance. */
const ANSWER = /* glsl */ `
  float awake_() { return step(0.5, fract(sin(pokes * 12.9898) * 43758.5453)); }
  float open_() { return poked < 7.0 ? smoothstep(0.15, 0.9, poked) * smoothstep(7.0, 6.2, poked) : 0.0; }
`;

const SHAPES = /* glsl */ `
  float egg(vec3 p, vec3 at, vec3 size) { vec3 q = (p - at) / size; float k = length(q); return (k - 1.0) * min(size.x, min(size.y, size.z)) * mix(1.0, 1.15, step(1.0, k)); }
  float stick(vec3 p, vec3 a, vec3 b, float from, float to) { vec3 q = p - a, w = b - a; float h = clamp(dot(q, w) / dot(w, w), 0.0, 1.0); return length(q - w * h) - mix(from, to, h); }
  float headOf(vec3 p) {
    vec3 e = vec3(abs(p.x), p.yz);
    float d = egg(p, vec3(0.0), vec3(0.185, 0.165, 0.175));
    d = melt(d, egg(e, vec3(0.045, -0.055, 0.135), vec3(0.075, 0.055, 0.075)), 0.09);
    d = melt(d, egg(p, vec3(0.0, -0.10, 0.10), vec3(0.075, 0.05, 0.07)), 0.07);
    // Ears: thin cones, hollow in front.
    float ear = stick(e, vec3(0.105, 0.10, -0.01), vec3(0.155, 0.27, -0.02), 0.072, 0.006);
    ear = max(ear, -(length(e - vec3(0.135, 0.18, 0.075)) - 0.072));
    d = melt(d, ear, 0.035);
    // Eye sockets.
    d = -melt(-d, length(e - vec3(0.075, 0.018, 0.185)) - 0.026, 0.03);
    return d;
  }
`;

/** A cat that sits and looks at us, like the bronze ones of old Egypt. */
const Sitting = carved({
  radius: 0.85, at: [0, -0.125, 0], shine: 1.25, steps: 84,
  shape: /* glsl */ `
    ${SHAPES}
    float shape(vec3 p) {
      p *= 1.0;
      vec3 e = vec3(abs(p.x), p.yz);
      float tilt = 0.05 * sin(time * 0.6);
      vec3 h = p - vec3(0.0, 0.50, 0.10); h.xz = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * h.xz;
      float d = egg(p, vec3(0.0, -0.32, -0.12), vec3(0.29, 0.33, 0.33));
      d = melt(d, egg(p, vec3(0.0, 0.02, 0.0), vec3(0.20, 0.33, 0.21)), 0.2);
      d = melt(d, stick(p, vec3(0.0, 0.18, 0.02), vec3(0.0, 0.42, 0.07), 0.15, 0.12), 0.1);
      // Front legs and paws, thighs and hind paws.
      d = melt(d, stick(e, vec3(0.09, 0.0, 0.14), vec3(0.085, -0.6, 0.21), 0.085, 0.052), 0.07);
      d = melt(d, egg(e, vec3(0.088, -0.625, 0.255), vec3(0.062, 0.042, 0.088)), 0.03);
      d = melt(d, egg(e, vec3(0.235, -0.44, 0.0), vec3(0.12, 0.2, 0.235)), 0.07);
      d = melt(d, egg(e, vec3(0.235, -0.632, 0.16), vec3(0.066, 0.04, 0.14)), 0.03);
      d = melt(d, headOf(h), 0.06);
      // The tail lies around the side.
      float a = atan(p.z + 0.1, p.x);
      float ring = length(vec2(length(vec2(p.x, p.z + 0.1)) - 0.40, p.y + 0.62)) - mix(0.036, 0.05, smoothstep(1.2, -1.6, a));
      ring = max(ring, a - 1.25); ring = max(ring, -a - 2.6);
      d = melt(d, ring, 0.05);
      return d;
    }`,
  skin: /* glsl */ `
    vec3 skin(vec3 p, vec3 n) {
      vec3 h = p - vec3(0.0, 0.50, 0.10); vec3 e = vec3(abs(h.x), h.yz);
      vec3 c = vec3(0.045, 0.075, 0.085) * (0.75 + 0.5 * soft(p * 1.6).r);
      // A collar, earrings and eyes of gold.
      float collar = smoothstep(0.024, 0.018, abs(p.y - 0.285 + p.z * 0.35)) * step(length(p.xz - vec2(0.0, 0.05)), 0.22);
      c = mix(c, vec3(0.95, 0.60, 0.18), collar * (0.7 + 0.3 * sin(atan(p.z, p.x) * 60.0)));
      float eye = smoothstep(0.031, 0.026, length((e - vec3(0.075, 0.018, 0.165)) * vec3(0.9, 1.25, 0.4)));
      float slit = smoothstep(0.009, 0.004, abs(e.x - 0.074)) * smoothstep(0.024, 0.018, abs(e.y - 0.018));
      c = mix(c, mix(vec3(2.6, 1.55, 0.35), vec3(0.01), slit), eye * step(0.1, h.z));
      float nose = smoothstep(0.022, 0.016, length((h - vec3(0.0, -0.035, 0.205)) * vec3(1.0, 1.4, 0.6)));
      return mix(c, vec3(0.45, 0.16, 0.10), nose);
    }`,
  shown: `${ANSWER} float shown() { return open_() * awake_(); }`,
});

/** The same cat asleep, rolled up. */
const Asleep = carved({
  radius: 0.78, at: [0, -0.255, 0], shine: 1.25, steps: 84, tilt: [0, -0.35, 0],
  shape: /* glsl */ `
    ${SHAPES}
    float shape(vec3 p) {
      p.y += 0.28;
      float breath = 1.0 + 0.018 * sin(time * 1.6);
      float a = atan(p.z, p.x), r = length(p.xz);
      // The body bends around. Thick at the hips, thinner at the shoulders.
      float thick = mix(0.25, 0.19, smoothstep(-0.6, 1.0, sin(a + 0.6))) * breath;
      float d = length(vec2(r - 0.36, (p.y + 0.03) * 1.02)) - thick;
      d = melt(d, egg(p, vec3(0.30, 0.04, -0.12), vec3(0.24, 0.23, 0.28)), 0.12);
      // Head on the paws.
      vec3 h = p - vec3(-0.16, 0.06, 0.42);
      h.xy = mat2(0.93, -0.37, 0.37, 0.93) * h.xy; h.yz = mat2(0.90, 0.43, -0.43, 0.90) * h.yz;
      d = melt(d, headOf(h), 0.045);
      d = melt(d, stick(p, vec3(-0.30, -0.13, 0.36), vec3(0.10, -0.17, 0.60), 0.07, 0.05), 0.04);
      // The tail closes the ring.
      float tail = length(vec2(r - 0.60, p.y + 0.15)) - 0.052;
      tail = max(tail, abs(a - 0.45) - 1.0);
      return melt(d, tail, 0.04);
    }`,
  skin: /* glsl */ `
    vec3 skin(vec3 p, vec3 n) {
      p.y += 0.28;
      vec3 h = p - vec3(-0.16, 0.06, 0.42);
      h.xy = mat2(0.93, -0.37, 0.37, 0.93) * h.xy; h.yz = mat2(0.90, 0.43, -0.43, 0.90) * h.yz;
      vec3 e = vec3(abs(h.x), h.yz);
      vec3 c = vec3(0.045, 0.075, 0.085) * (0.75 + 0.5 * soft(p * 1.6).r);
      float shut = smoothstep(0.007, 0.003, abs(length(e.xy - vec2(0.075, 0.045)) - 0.034)) * step(e.y, 0.03) * step(0.1, h.z);
      c = mix(c, vec3(0.95, 0.60, 0.18), shut);
      float nose = smoothstep(0.022, 0.016, length((h - vec3(0.0, -0.035, 0.205)) * vec3(1.0, 1.4, 0.6)));
      return mix(c, vec3(0.45, 0.16, 0.10), nose);
    }`,
  shown: `${ANSWER} float shown() { return open_() * (1.0 - awake_()); }`,
});

/** As long as the case is shut there is only mist in it, in which both can be made out. */
const Mist = volume({
  radius: 0.96, steps: 40,
  look: /* glsl */ `
    ${ANSWER}
    vec4 look(vec3 p) {
      vec3 b = abs(p * 0.96);
      float inside = smoothstep(0.55, 0.36, b.x) * smoothstep(0.55, 0.36, b.z) * smoothstep(0.70, 0.5, b.y);
      vec4 n = soft(p * 0.6 + vec3(0.0, -time * 0.018, 0.0)), m = fine(p * 0.7 + n.xyz * 0.3 + time * 0.006);
      float curl = 1.0 - smoothstep(0.0, 0.2, abs(n.r * 0.5 + m.g * 0.5 - 0.5));
      float sits = smoothstep(0.34, 0.0, length((p - vec3(0.0, -0.1, 0.0)) * vec3(1.0, 0.45, 1.0))), lies = smoothstep(0.62, 0.1, length((p - vec3(0.0, -0.5, 0.0)) * vec3(0.8, 1.9, 0.8)));
      float sway = 0.5 + 0.5 * sin(time * 0.9);
      float here = inside * (0.12 + 0.85 * curl) * (1.0 - open_());
      vec3 tone = mix(vec3(0.05, 0.36, 0.40), vec3(0.75, 0.92, 0.82), curl * curl);
      tone = mix(tone, vec3(1.0, 0.62, 0.22) * 1.6, sits * sway + lies * (1.0 - sway));
      return vec4(tone * here * 1.6, here * 1.6);
    }`,
});

const POSTS: Vec3[] = [-1, 1].flatMap((x) => [-1, 1].map((z): Vec3 => [x * 0.56, 0, z * 0.56]));

/** A museum case of glass and brass. A press lifts it. */
function Case(props: ThingProps) {
  const lid = useRef<Group>(null);
  useFrame(() => {
    const open = props.current ? pulse(props.controls.current.poked, 0.9, 5.2, 0.8) : 0;
    if (lid.current) {
      lid.current.position.y = open * open * (3 - 2 * open) * 1.5;
      lid.current.visible = open < 0.995;
    }
  });
  return (
    <>
      <Slab size={[1.34, 1.34, 0.1]} position={[0, -0.78, 0]} rotation={[Math.PI / 2, 0, 0]} corner={0.03}><Metal tone="black" /></Slab>
      <Slab size={[1.2, 1.2, 0.05]} position={[0, -0.72, 0]} rotation={[Math.PI / 2, 0, 0]} corner={0.02}><Metal tone="brass" /></Slab>
      <Round position={[0, -0.69, 0]} points={[[0, 0.012], [0.5, 0.012], [0.51, 0], [0.51, -0.02]]}><meshPhysicalMaterial color="#0a3a42" roughness={0.5} /></Round>
      <group ref={lid}>
        <Bolts at={POSTS} radius={0.018} height={1.42} sides={16}><Metal tone="brass" /></Bolts>
        {[-0.7, 0.71].flatMap((y) => [0, 1].flatMap((turn) => [-1, 1].map((side) => (
          <Slab key={`${y}${turn}${side}`} size={[1.15, 0.034, 0.034]} position={turn ? [side * 0.56, y, 0] : [0, y, side * 0.56]} rotation={[0, turn * Math.PI / 2, 0]} corner={0.006} bevel={0.005}><Metal tone="brass" /></Slab>
        ))))}
        <Round position={[0, 0.76, 0]} points={[[0, 0.09], [0.035, 0.085], [0.05, 0.06], [0.03, 0.03], [0.045, 0.0], [0.09, -0.035], [0, -0.035]]} segments={48}><Metal tone="gold" /></Round>
        <mesh renderOrder={4}>
          <boxGeometry args={[1.1, 1.4, 1.1]} />
          <meshPhysicalMaterial color="#94d2bd" transparent opacity={0.09} roughness={0.05} clearcoat={1} depthWrite={false} envMapIntensity={1.7} />
        </mesh>
      </group>
    </>
  );
}

const Turned = together(Case, Mist, Sitting, Asleep);
export const Box = (props: ThingProps) => <Turning {...props}><Turned {...props} /></Turning>;
