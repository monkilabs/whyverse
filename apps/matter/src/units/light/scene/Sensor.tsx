import { card, Metal, Slab, specks, threads, together, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

/** The picture that falls onto the chip: the Earth, the Sun behind it, and the Moon. Dot by dot, and grainy while there is little light. */
const Dots = card({
  size: 0.72, solid: true, flat: true,
  paint: `
    vec3 scene_(vec2 p) {
      float sky = 0.03, d = length(p - vec2(-0.10, -0.06));
      vec3 c = vec3(0.02, 0.05, 0.08) + sky;
      float halo = exp(-max(length(p - vec2(0.12, 0.20)) - 0.40, 0.0) * 5.0);
      c += vec3(1.0, 0.75, 0.42) * halo * 0.55;
      if (d < 0.44) { float lit_ = clamp(dot(normalize(vec3((p - vec2(-0.10, -0.06)) / 0.44, sqrt(max(0.0, 1.0 - d * d / 0.1936)))), normalize(vec3(0.55, 0.65, 0.35))), 0.0, 1.0); float land = smoothstep(0.50, 0.56, fbm(vec3(p * 5.0, 2.0))); c = mix(vec3(0.05, 0.28, 0.42), vec3(0.32, 0.45, 0.25), land) * (0.08 + 1.5 * lit_) + vec3(0.9, 0.95, 1.0) * smoothstep(0.52, 0.75, fbm(vec3(p * 7.0 + 9.0, 4.0))) * lit_; }
      float m = length(p - vec2(0.62, -0.58)); if (m < 0.13) c = vec3(0.75, 0.86, 0.80) * (0.35 + 0.75 * clamp((p.x - 0.62 + p.y + 0.58) * 4.0 + 0.5, 0.0, 1.0));
      return c;
    }
    vec4 paint(vec2 p) {
      if (max(abs(p.x), abs(p.y)) > 1.0) return vec4(0.0);
      const float N = 46.0; vec2 q = p * 0.5 * N, cell = floor(q) + 0.5, l = abs(q - cell);
      float long_ = pow(dial, 1.6) * 60.0 + 0.6;
      vec3 light = scene_(cell / N * 2.0);
      // Light comes in single drops, so little of it is uneven.
      vec3 luck_ = vec3(hash(vec3(cell, 1.0)), hash(vec3(cell, 2.0)), hash(vec3(cell, 3.0))) + hash(vec3(cell, 7.0)) - 1.0;
      vec3 seen = (light * long_ + sqrt(light * long_) * luck_ * 1.6) / 60.0;
      seen = floor(max(seen, 0.0) * 40.0) / 40.0;
      float wall = smoothstep(0.50, 0.42, max(l.x, l.y));
      return vec4(mix(vec3(0.02, 0.05, 0.06), seen * 1.5, wall), 1.0);
    }`,
});
function Chip(props: ThingProps) {
  return (
    <Turning {...props}>
      <group rotation-x={-1.02}>
        <Slab size={[1.62, 1.62, 0.09]} position={[0, 0, -0.06]} corner={0.03}><Metal tone="gold" /></Slab>
        <Slab size={[1.92, 1.92, 0.10]} position={[0, 0, -0.14]} corner={0.05}><meshPhysicalMaterial color="#0c2a33" roughness={0.4} clearcoat={0.5} /></Slab>
        <Dots {...props} />
      </group>
    </Turning>
  );
}
/** Light falls onto it, */
const Rain = threads({
  count: 300, points: 5, width: 0.0055, strength: 1.8, colour: (random) => (random() < 0.6 ? '#ffe2a8' : '#9fdcff'),
  path: `vec3 path(float s, float id) {
    vec2 to = (luck.xy * 2.0 - 1.0) * 0.70; float t = fract(luck.z + time * (0.35 + 0.2 * luck.w));
    vec3 end = vec3(to.x, to.y * 0.52, -to.y * 0.85) + vec3(0.0, 0.02, 0.0);
    float up = (1.0 - t) * 1.05 + (1.0 - s) * 0.12;
    vTint.a = s * (0.12 + 0.75 * dial) * smoothstep(1.05, 0.7, up) * step(0.02, up);
    return end + vec3(0.10, 1.0, 0.25) * up;
  }`,
});
/** and electrons jump out of it. */
const Loose = specks({
  count: 260,
  make: (random) => ({ at: [random() * 2 - 1, random() * 2 - 1, random()], colour: '#5fb4ff', size: 0.03, strength: 1.3 }),
  move: 'vec3 move(vec3 p) { float t = fract(p.z + time * (0.35 + seed * 0.25)); vTint.a *= (1.0 - t) * step(seed, 0.15 + 0.85 * dial); vec2 to = p.xy * 0.70; return vec3(to.x, to.y * 0.52 + 0.02 + 0.16 * sin(t * 3.14159), -to.y * 0.85 + 0.05); }',
});
export const Sensor = together(Chip, Rain, Loose);
