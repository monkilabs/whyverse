import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { galaxy, specks, spiralStar, volume } from '@stage/things';
import type { ThingProps } from '@stage';

/** The gas of a galaxy is torn apart as soon as they fall through each other. The stars go on. */
const THERE = '(poked < 40.0 ? max(1.0 - smoothstep(2.0, 4.6, poked), smoothstep(16.5, 18.5, poked)) : 1.0)';
const Large = galaxy({ arms: 2, twist: 3.0, radius: 0.56, stars: 1, spin: 0.9, shown: THERE });
const Small = galaxy({ arms: 2, twist: 2.6, radius: 0.42, stars: 1, spin: 0.9, shown: THERE });

/** Its stars, one by one. A press lets the galaxies fall into each other, throw out long tails, and settle as one. */
const Stars = specks({
  count: 64_000, noise: true,
  make: (random, i) => {
    const star = spiralStar(random, i, 2, 3.0);
    // The second one is a little smaller. Its height carries the mark of which galaxy this is.
    const second = i % 5 < 2;
    return { ...star, size: star.size * 0.42, at: [star.at[0] * (second ? 0.42 : 0.56), star.at[1] * 0.5 + (second ? 10 : 0), star.at[2] * (second ? 0.42 : 0.56)], colour: second && random() < 0.5 ? '#ffc79a' : star.colour };
  },
  move: /* glsl */ `
    vec3 tip(vec3 p, float a, float b) {
      // The same angles and the same way round as the glow of the two, at the end of this file.
      p.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.yz;
      p.xy = mat2(cos(b), sin(b), -sin(b), cos(b)) * p.xy;
      return p;
    }
    vec3 move(vec3 p) {
      float second = step(5.0, p.y); p.y -= second * 10.0;
      float t = poked < 40.0 ? poked : 0.0;
      float r = length(p.xz), way = second * 2.0 - 1.0;
      float a = time * 0.05 / (0.15 + r) + t * 0.12 / (0.12 + r);
      p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
      vec3 q = tip(p, 0.5 + second * 0.7, second * 0.9 - 0.3);
      // The middles swing past each other twice and then stay together.
      float gap = t < 0.01 ? 1.0 : exp(-t * 0.32) * abs(cos(t * 0.62));
      vec3 centre = vec3(way * 0.62 * gap, -way * 0.12 * gap, way * 0.3 * sin(min(t, 5.0) * 0.62) * exp(-t * 0.3));
      // Outer stars are held loosely: they are pulled out into tails.
      float loose = smoothstep(0.16, 0.5, r) * smoothstep(1.4, 5.0, t);
      vec3 tail = normalize(q + vec3(0.001)) * loose * (0.35 + 0.9 * seed) * (0.5 + noise(q * 4.0));
      float mixed = smoothstep(5.5, 11.0, t);
      float up = fract(seed * 917.3) * 2.0 - 1.0, turn_ = fract(seed * 353.9) * 6.2832;
      vec3 one = vec3(cos(turn_) * sqrt(1.0 - up * up), up * 0.7, sin(turn_) * sqrt(1.0 - up * up)) * (0.02 + 0.66 * pow(fract(seed * 77.7), 2.2));
      // At rest the glow of the galaxies carries the picture. After a long while the scene starts afresh.
      vTint.a *= mix(0.14, 1.0, smoothstep(1.5, 4.0, t)) * (1.0 - smoothstep(16.0, 17.5, t) * step(t, 39.0) * smoothstep(40.0, 18.0, t));
      vTint.rgb = mix(vTint.rgb, vec3(1.0, 0.8, 0.55), mixed * 0.6);
      return mix(centre + q + tail, one, mixed * (1.0 - loose * 0.7));
    }`,
});
/** The glow of what they become, and of the gas that lights up when they collide. */
const Merged = volume({
  radius: 0.9, steps: 34,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float t = poked < 40.0 ? poked : 0.0, r = length(p * vec3(1.0, 1.4, 1.0));
      float one = smoothstep(4.0, 10.0, t) * smoothstep(17.5, 16.0, t), burst = smoothstep(1.6, 3.0, t) * smoothstep(9.0, 4.5, t);
      if (one + burst < 0.01) return vec4(0.0);
      vec4 n = soft(p * 0.5 + 0.1), m = fine(p * 0.7 + n.xyz * 0.4);
      vec3 light = mix(vec3(1.0, 0.56, 0.28), vec3(1.0, 0.86, 0.62), exp(-r * 5.0)) * (exp(-r * 7.0) * 1.8 + exp(-r * 22.0) * 7.0) * one;
      light += (vec3(0.30, 0.66, 0.85) * pow(n.r * m.g * 2.0, 2.0) + vec3(1.0, 0.28, 0.24) * pow(max(m.r * n.b * fine(p * 1.9).g * 4.4 - 0.7, 0.0), 1.4) * 9.0) * exp(-r * 3.2) * burst * 2.6;
      return vec4(light * smoothstep(1.0, 0.6, length(p)), 0.0);
    }`,
});

/** Two galaxies. */
export function Meeting(props: ThingProps) {
  const both = [useRef<Group>(null), useRef<Group>(null)];
  useFrame(() => {
    const { poked } = props.controls.current;
    const t = props.current && poked < 40 && poked < 16.5 ? poked : 0;
    // The same path as in the program above.
    const gap = t < 0.01 ? 1 : Math.exp(-t * 0.32) * Math.abs(Math.cos(t * 0.62));
    const deep = 0.3 * Math.sin(Math.min(t, 5) * 0.62) * Math.exp(-t * 0.3);
    both.forEach((group, i) => { const way = i * 2 - 1; group.current?.position.set(way * 0.62 * gap, -way * 0.12 * gap, way * deep); });
  });
  return (
    <>
      <group ref={both[0]} position={[-0.62, 0.12, 0]}><group rotation={[0, 0, -0.3]}><group rotation-x={0.5}><Large {...props} /></group></group></group>
      <group ref={both[1]} position={[0.62, -0.12, 0]}><group rotation={[0, 0, 0.6]}><group rotation-x={1.2}><Small {...props} /></group></group></group>
      <Stars {...props} />
      <Merged {...props} />
    </>
  );
}
