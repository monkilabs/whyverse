import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { threads, together, volume } from '@stage/things';
import type { ThingProps } from '@stage';

/** How much of the answer shows after a press, and which side gets the bright one. It looks like chance. */
const ANSWER = /* glsl */ `
  float seen_() { return poked < 6.0 ? smoothstep(0.3, 0.62, poked) * smoothstep(6.0, 5.2, poked) : 0.0; }
  float left_() { return step(0.5, fract(sin(pokes * 78.233) * 43758.5453)); }
`;

/** Undecided, a ball is a slow grey whirl. Decided, it is all light or all dark. */
const ball = (side: -1 | 1, half: number | null) => {
  const Inside = volume({
    radius: 0.27, steps: 26, spin: 2.2 * side,
    look: /* glsl */ `
      ${half === null ? 'float seen_() { return 0.0; } float left_() { return 0.0; }' : ANSWER}
      vec4 look(vec3 p) {
        float r = length(p);
        float a = 2.6 * (1.0 - r) + p.y * 2.0;
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
        vec4 n = soft(p * 0.42 + vec3(0.0, time * 0.016, ${side.toFixed(1)}));
        vec4 m = soft(p * 1.3 + n.xyz * 0.25);
        float inside = smoothstep(1.0, 0.9, r);
        float strand = smoothstep(0.42, 0.78, n.r * 0.55 + m.g * 0.5);
        float bright = ${side < 0 ? 'left_()' : '1.0 - left_()'}, seen = seen_();
        vec3 grey = mix(vec3(0.10, 0.20, 0.21), vec3(0.62, 0.86, 0.78), strand) * (0.25 + 1.6 * strand);
        vec3 light = mix(grey, bright > 0.5 ? vec3(1.0, 0.93, 0.78) * (0.7 + 2.2 * strand) * 1.6 : vec3(0.004, 0.010, 0.012), seen);
        return vec4(light * inside * 1.5, inside * mix(1.5 + 4.0 * strand, bright > 0.5 ? 1.0 : 16.0, seen));
      }`,
  });
  return function Ball(props: ThingProps) {
    const place = useRef<Group>(null);
    useFrame(() => {
      const { dial, time } = props.controls.current;
      place.current?.position.set(side * (half ?? 0.2 + 0.68 * dial), Math.sin(time * 1.1) * 0.02 * side, 0);
      if (half === null) place.current?.scale.setScalar(1 - 0.38 * dial);
    });
    return (
      <group ref={place} position-x={side * (half ?? 0.5)}>
        <Inside {...props} />
        {/* A thin shell of glass, for the studio to shine in. */}
        <mesh renderOrder={3}>
          <sphereGeometry args={[0.272, 96, 64]} />
          <meshPhysicalMaterial color="#94d2bd" transparent opacity={0.07} roughness={0.04} metalness={0} clearcoat={1} depthWrite={false} envMapIntensity={1.6} />
        </mesh>
      </group>
    );
  };
};

/** What links the two: fine threads that wind around each other. `half` is how far apart they are. */
const link = (half: string, shown: string) =>
  threads({
    count: 34, points: 110, width: 0.0042, strength: 1.7,
    colour: (random, id) => (id % 2 ? '#ee9b52' : random() < 0.5 ? '#94d2bd' : '#4fb9b0'),
    path: /* glsl */ `
      vec3 path(float s, float id) {
        float half_ = ${half}, u = s * 2.0 - 1.0;
        float a = u * (3.0 + 4.0 * half_) + luck.x * 6.2832 - time * (0.5 + luck.y * 0.7);
        float room = 1.0 - u * u;
        float wide_ = room * (0.05 + 0.13 * luck.z) + 0.10 * (1.0 - room);
        float run = fract(s * 1.4 - time * 0.22 * (mod(id, 2.0) * 2.0 - 1.0) + luck.w);
        vTint.a = (0.16 + 0.95 * pow(1.0 - abs(run * 2.0 - 1.0), 6.0)) * ${shown} * smoothstep(0.0, 0.08, room);
        return vec3(u * half_, cos(a) * wide_, sin(a) * wide_);
      }`,
  });

export const Pair = together(
  link('0.60', '(poked < 6.0 ? 1.0 - 0.9 * smoothstep(0.25, 0.5, poked) * smoothstep(6.0, 5.2, poked) : 1.0)'),
  ball(-1, 0.66), ball(1, 0.66),
);
export const FarPair = together(link('(0.18 + 0.66 * dial)', '(1.0 - 0.55 * dial)'), ball(-1, null), ball(1, null));
