import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { card, Metal, Slab, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

/** Regions in iron, each with its own direction. The strong magnet makes those grow that agree with it. */
const Regions = card({
  size: 0.72, solid: true, flat: true,
  paint: `
    vec2 seat(vec2 n) { return n + 0.5 + 0.38 * sin(vec2(hash(vec3(n, 1.0)), hash(vec3(n, 2.0))) * 6.2832); }
    float heading(vec2 n) { float h = hash(vec3(n, 5.0)); return floor(h * 4.0) * 1.5708 + 0.3 * (h - 0.5); }
    vec4 paint(vec2 p) {
      if (max(abs(p.x), abs(p.y)) > 0.985) return vec4(0.0);
      vec2 q = p * 3.0 + 0.13 * vec2(noise(vec3(p * 5.0, 1.0)), noise(vec3(p * 5.0, 7.0)));
      float best = 9.0, next = 9.0; vec2 mine = vec2(0.0);
      float pull = 0.95 * smoothstep(0.0, 0.95, dial);
      for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
        vec2 n = floor(q) + vec2(x, y);
        // Whoever points to the magnet, on the right, wins ground.
        float d = length(q - seat(n)) - pull * (0.5 + 0.75 * cos(heading(n)));
        if (d < best) { next = best; best = d; mine = n; } else if (d < next) next = d;
      }
      float turn = heading(mine) * mix(1.0, 0.25, smoothstep(0.85, 1.0, dial));
      vec2 way = vec2(cos(turn), sin(turn));
      float agree = 0.5 + 0.5 * way.x;
      vec3 colour = mix(vec3(0.12, 0.25, 0.30), vec3(0.30, 0.68, 0.62), agree);
      colour *= 0.82 + 0.3 * fbm(vec3(p * 26.0, 3.0));
      // A row of small arrows shows the direction.
      vec2 g = p * 9.0, c = floor(g) + 0.5, l = g - c; vec2 a = vec2(dot(l, way), dot(l, vec2(-way.y, way.x)));
      float shaft = step(abs(a.y), 0.045) * step(abs(a.x), 0.30), tip = step(abs(a.y), (0.36 - a.x) * 0.75) * step(0.14, a.x) * step(a.x, 0.36);
      colour = mix(colour, vec3(0.95, 0.97, 0.90), max(shaft, tip) * 0.85);
      colour *= mix(0.35, 1.0, smoothstep(0.0, 0.07, next - best));
      return vec4(colour, 1.0);
    }`,
});

/** A piece of iron with its front polished, and a strong magnet that comes closer with the dial. */
export function Iron(props: ThingProps) {
  const magnet = useRef<Group>(null);
  useFrame(() => { magnet.current?.position.setX(1.16 - 0.52 * props.controls.current.dial); });
  return (
    <Turning {...props}>
      <group position-x={-0.42}>
        <Slab size={[1.5, 1.5, 0.3]} position={[0, 0, -0.16]} corner={0.05} bevel={0.02}><Metal tone="dull" /></Slab>
        <Regions {...props} />
      </group>
      <group ref={magnet}>
        <Slab size={[0.3, 0.9, 0.3]} position={[0, 0, -0.16]} corner={0.02} bevel={0.015}><Metal color="#b8452f" metalness={0.35} roughness={0.35} /></Slab>
        <Slab size={[0.3, 0.9, 0.3]} position={[0.31, 0, -0.16]} corner={0.02} bevel={0.015}><Metal color="#5fb8a6" metalness={0.35} roughness={0.35} /></Slab>
      </group>
    </Turning>
  );
}
