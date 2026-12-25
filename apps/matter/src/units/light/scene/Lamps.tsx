import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { MeshBasicMaterial } from 'three';
import { card, Metal, Round, Turning, volume } from '@stage/things';
import type { ThingProps } from '@stage';

/** Three lamps throw their light on one wall. Where all of it meets, it is white. */
const Wall = card({
  size: 0.86, flat: true, at: [0, 0.1, -0.35], solid: true,
  paint: `vec4 paint(vec2 p) {
    float edge = smoothstep(1.0, 0.97, max(abs(p.x), abs(p.y)));
    vec2 a = vec2(-0.27, -0.17), b = vec2(0.27, -0.17), c = vec2(0.0, 0.30);
    float r = smoothstep(0.60, 0.52, length(p - a)), g = smoothstep(0.60, 0.52, length(p - b)), u = smoothstep(0.60, 0.52, length(p - c)) * dial;
    float grain = 0.93 + 0.14 * noise(vec3(p * 70.0, 1.0));
    vec3 light = vec3(1.0, 0.03, 0.02) * r + vec3(0.02, 0.85, 0.07) * g + vec3(0.03, 0.12, 1.0) * u;
    return vec4((light * 0.95 + vec3(0.015, 0.035, 0.04)) * grain, edge);
  }`,
});
const cone = (x: number, y: number, tone: string, by: string) =>
  volume({
    radius: 1.1, steps: 34,
    look: `vec4 look(vec3 p) {
      p *= 1.1; vec3 from = vec3(${x.toFixed(2)}, ${y.toFixed(2)}, 0.86), to = vec3(${(x * 0.30).toFixed(3)}, ${(y * 0.36 + 0.08).toFixed(3)}, -0.34);
      vec3 way = normalize(to - from); float along = dot(p - from, way), wide = 0.05 + along * 0.33, off = length(p - from - way * along);
      float in_ = smoothstep(wide, wide * 0.55, off) * step(0.0, along) * step(-0.34, p.z);
      return vec4(${tone} * in_ * (0.16 + 0.10 * soft(p * 0.7 + time * 0.01).x) * ${by} / (0.35 + along), 0.0);
    }`,
  });
const Red = cone(-0.62, -0.52, 'vec3(1.0, 0.06, 0.03)', '1.0');
const Green = cone(0.62, -0.52, 'vec3(0.04, 0.9, 0.12)', '1.0');
const Blue = cone(0, 0.80, 'vec3(0.05, 0.2, 1.0)', 'dial');

export function Lamps(props: ThingProps) {
  const blue = useRef<MeshBasicMaterial>(null);
  useFrame(() => { blue.current?.color.setRGB(0.05 + 0.1 * props.controls.current.dial, 0.08 + 0.5 * props.controls.current.dial, 0.15 + 2.2 * props.controls.current.dial); });
  const lamp = (x: number, y: number, tint: [number, number, number] | null) => (
    <group position={[x, y, 0.88]} rotation={[Math.PI / 2 + y * 0.45, 0, x * 0.5]}>
      <Round points={[[0, 0.12], [0.05, 0.12], [0.07, 0.10], [0.075, 0.0], [0.11, -0.09], [0.10, -0.09], [0.065, 0.0], [0, 0.0]]}><Metal tone="black" /></Round>
      <mesh position={[0, -0.03, 0]}><sphereGeometry args={[0.052, 24, 16]} />{tint ? <meshBasicMaterial color={tint} toneMapped={false} /> : <meshBasicMaterial ref={blue} toneMapped={false} />}</mesh>
    </group>
  );
  return (
    <Turning {...props}>
      <Wall {...props} />
      <Red {...props} /><Green {...props} /><Blue {...props} />
      {lamp(-0.62, -0.52, [2.4, 0.3, 0.2])}{lamp(0.62, -0.52, [0.3, 2.0, 0.4])}{lamp(0, 0.8, null)}
    </Turning>
  );
}
