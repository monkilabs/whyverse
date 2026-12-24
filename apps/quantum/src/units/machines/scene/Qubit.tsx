import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Metal, Round, threads, together, volume } from '@stage/things';
import type { ThingProps } from '@stage';

const R = 0.78;

/** The ball of all states of a qubit: up is 0, down is 1, everything between is both. */
const Net = threads({
  count: 12 + 11 + 46, points: 200, width: 0.0034, strength: 1.5, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = s * 6.2832, down = dial * 3.14159, spin_ = time * 0.9;
      vec3 arrow = vec3(sin(down) * cos(spin_), cos(down), sin(down) * sin(spin_));
      vec3 p;
      if (id < 12.0) {
        // From pole to pole, and back on the other side.
        float turn_ = id / 12.0 * 3.14159;
        p = vec3(sin(a) * cos(turn_), cos(a), sin(a) * sin(turn_));
        vTint.a = 0.2;
      } else if (id < 23.0) {
        float up = cos((id - 11.0) / 12.0 * 3.14159);
        p = vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up));
        vTint.a = abs(up) < 0.01 ? 0.85 : 0.2;
      } else {
        // Where the arrow has just been.
        float k = (id - 23.0) / 46.0, before = spin_ - (1.0 - s) * 2.6;
        float tip = down + (k - 0.5) * 0.16;
        p = vec3(sin(tip) * cos(before), cos(tip), sin(tip) * sin(before));
        vTint.rgb = vec3(1.0, 0.62, 0.24);
        vTint.a = s * s * (0.12 + 0.6 * pow(1.0 - abs(k * 2.0 - 1.0), 3.0));
        return p * ${R};
      }
      vTint.rgb = mix(vec3(0.95, 0.72, 0.38), vec3(0.32, 0.72, 0.74), smoothstep(0.75, -0.75, p.y));
      vTint.a *= 1.0 + 3.0 * smoothstep(0.86, 1.0, dot(p, arrow));
      return p * ${R};
    }`,
});

/** How likely each answer is, as light: at the top for 0, at the bottom for 1. */
const Inside = volume({
  radius: R, steps: 34,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float down = dial * 3.14159, zero = pow(cos(down * 0.5), 2.0), r = length(p);
      vec4 n = soft(p * 0.5 + vec3(0.0, time * 0.012, 0.0)), m = fine(p * 0.6 + n.xyz * 0.3);
      float strand = 0.3 + 1.5 * n.g * m.r * 1.8;
      float top = exp(-dot(p - vec3(0.0, 0.8, 0.0), p - vec3(0.0, 0.8, 0.0)) * 5.0), low = exp(-dot(p + vec3(0.0, 0.8, 0.0), p + vec3(0.0, 0.8, 0.0)) * 5.0);
      vec3 c = vec3(1.0, 0.58, 0.18) * top * zero + vec3(0.08, 0.62, 0.66) * low * (1.0 - zero);
      return vec4(c * strand * 2.6 * smoothstep(1.0, 0.85, r), 0.15 * strand);
    }`,
});

function Arrow({ controls }: ThingProps) {
  const around = useRef<Group>(null);
  const down = useRef<Group>(null);
  useFrame(() => {
    if (around.current) around.current.rotation.y = -controls.current.time * 0.9;
    if (down.current) down.current.rotation.z = -controls.current.dial * Math.PI;
  });
  return (
    <>
      <group ref={around}>
        <group ref={down}>
          <Round points={[[0, 0], [0.013, 0], [0.013, R - 0.17], [0.045, R - 0.175], [0.041, R - 0.16], [0.004, R - 0.012], [0, R - 0.005]]} segments={40}><Metal tone="gold" emissive="#7a3c00" emissiveIntensity={0.5} /></Round>
        </group>
      </group>
      <mesh castShadow><sphereGeometry args={[0.042, 40, 24]} /><Metal tone="steel" /></mesh>
      {/* The axis with its two bearings, and glass around it. */}
      {[1, -1].map((side) => (
        <group key={side} rotation-x={side < 0 ? Math.PI : 0}>
          <Round points={[[0, R], [0.03, R], [0.045, R + 0.012], [0.045, R + 0.035], [0.014, R + 0.045], [0.014, R + 0.1], [0, R + 0.1]]} segments={48}><Metal tone={side > 0 ? 'brass' : 'teal'} /></Round>
        </group>
      ))}
      {/* 0 is a ring at the top, 1 a stroke at the bottom. */}
      <mesh position-y={R + 0.185} castShadow><torusGeometry args={[0.055, 0.014, 20, 64]} /><Metal tone="gold" emissive="#a85a08" emissiveIntensity={0.5} /></mesh>
      <mesh position-y={-R - 0.185} castShadow><capsuleGeometry args={[0.014, 0.1, 8, 20]} /><Metal tone="teal" emissive="#0a9396" emissiveIntensity={0.9} /></mesh>
      <mesh renderOrder={4}><sphereGeometry args={[R + 0.005, 96, 64]} /><meshPhysicalMaterial color="#94d2bd" transparent opacity={0.06} roughness={0.03} clearcoat={1} depthWrite={false} envMapIntensity={1.7} /></mesh>
    </>
  );
}

export const Qubit = together(Inside, Net, Arrow);
