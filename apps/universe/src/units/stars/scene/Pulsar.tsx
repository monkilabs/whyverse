import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { LONGEST_STEP, star, threads, volume } from '@stage/things';
import type { ThingProps } from '@stage';

const Ball = star({ radius: 0.15, colours: ['#2a6f9c', '#bfe4ee', '#ffffff'], glow: ['#9fdcec', '#cfeef0'], bubbles: 0.8, activity: 0.2, reach: 3.0, spin: 0 });

/** Two beams from the magnetic poles, which are not where the axis is. */
const Beams = threads({
  count: 260, points: 60, width: 0.0045, strength: 2.2, colour: (random) => (random() < 0.3 ? '#fff4dc' : '#8fd8e0'),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float side = mod(id, 2.0) * 2.0 - 1.0, a = luck.x * 6.2832 + s * (luck.y - 0.5) * 1.5, out_ = 0.13 + s * 1.65;
      float wide_ = (0.012 + s * 0.13) * sqrt(luck.z);
      vTint.a = (0.10 + 0.8 * pow(0.5 + 0.5 * sin(s * 26.0 - time * 12.0 + luck.w * 5.0), 4.0)) * pow(1.0 - s, 1.3) * mix(1.0, 0.35, luck.z);
      return vec3(cos(a) * wide_, side * out_, sin(a) * wide_);
    }`,
});
const Glow = volume({
  radius: 1.5, steps: 40,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      p *= 1.5; float r = length(p), up = abs(p.y);
      float wide_ = 0.02 + up * 0.085, beam = exp(-dot(p.xz, p.xz) / (wide_ * wide_)) * exp(-up * 1.9) * smoothstep(0.1, 0.25, up);
      return vec4(vec3(0.30, 0.72, 0.80) * beam * 2.0, 0.0);
    }`,
});
/** Its magnetic field: on each loop, r = L × sin² of the angle from the pole. */
const Field = threads({
  count: 84, points: 90, width: 0.0034, strength: 1.35, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float loop = mod(id, 6.0), a = floor(id / 6.0) / 14.0 * 6.2832 + loop * 0.2;
      float big = 0.26 + 0.17 * loop, tip = mix(0.02, 3.1216, s), r = big * sin(tip) * sin(tip);
      float run = pow(0.5 + 0.5 * cos(s * 6.2832 - time * 1.6 + id * 1.7), 10.0);
      vTint.a = (0.22 + 0.7 * run) * (1.0 - loop * 0.12) * smoothstep(0.13, 0.17, r);
      vTint.rgb = mix(vTint.rgb, vec3(0.95, 0.72, 0.42), run * 0.7);
      return vec3(cos(a) * sin(tip), cos(tip), sin(a) * sin(tip)) * r;
    }`,
});

/** Turns once a second in the middle of the dial. Real ones do that too, and the fastest do it hundreds of times. */
export function Pulsar(props: ThingProps) {
  const axis = useRef<Group>(null);
  useFrame((_, delta) => {
    const { moving, dial, turned } = props.controls.current;
    if (!axis.current) return;
    if (moving) axis.current.rotation.y += Math.min(delta, LONGEST_STEP) * (0.5 + 9 * dial ** 2);
    if (props.current && turned !== 0) {
      axis.current.rotation.y += turned;
      props.controls.current.turned = 0;
    }
  });
  const calm = { ...props, current: false };
  return (
    <group rotation-z={-0.35}>
      <group ref={axis} rotation-y={0.9}>
        <group rotation-z={0.62}>
          <Field {...calm} />
          <Glow {...calm} />
          <Beams {...calm} />
        </group>
      </group>
      <Ball {...calm} />
    </group>
  );
}
