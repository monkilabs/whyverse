import { Bolts, card, Metal, Pipe, Slab, together, Turning, volume } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const PADS = Array.from({ length: 9 }, (_, i) => (i - 4) * 0.092);
/** The four sides of the chip: how to turn a pad that was made for the right side. */
const SIDES = [0, 1, 2, 3].map((side) => (side * Math.PI) / 2);

function Board(props: ThingProps) {
  return (
    <Turning {...props}>
      <group rotation-x={-Math.PI / 2}>
        {/* A copper block, a board, and the frame around the chip. */}
        <Slab size={[1.62, 1.62, 0.12]} position={[0, 0, -0.1]} corner={0.06}><Metal tone="copper" /></Slab>
        <Slab size={[1.5, 1.5, 0.05]} position={[0, 0, -0.02]} corner={0.04}><meshPhysicalMaterial color="#06343b" roughness={0.38} clearcoat={0.7} clearcoatRoughness={0.3} /></Slab>
        <Slab size={[0.94, 0.94, 0.02]} position={[0, 0, 0.008]} corner={0.02}><Metal tone="gold" /></Slab>
        <Slab size={[0.84, 0.84, 0.03]} position={[0, 0, 0.03]} corner={0.005} bevel={0.003}><meshPhysicalMaterial color="#0a1f26" roughness={0.08} metalness={0.5} clearcoat={1} /></Slab>
        <group position-z={0.0475}><Circuit {...props} /></group>
        {SIDES.map((turn) => (
          <group key={turn} rotation-z={turn}>
            {PADS.map((y, i) => (
              <group key={y}>
                {/* The strip on the board, and the fine wire that leads to the chip. */}
                <Slab size={[0.17, 0.042, 0.008]} position={[0.6, y * 1.22, 0.008]} corner={0.004} bevel={0.002}><Metal tone="gold" /></Slab>
                <Pipe through={[[0.545, y * 1.2, 0.012], [0.5, y * 1.12, 0.075], [0.44, y * 1.1, 0.085], [0.392, y * 0.98, 0.047]]} width={0.0042} segments={20}><Metal tone="gold" /></Pipe>
                {i % 4 === 0 && <Slab size={[0.05, 0.03, 0.026]} position={[0.71, y * 1.22, 0.014]} corner={0.004} bevel={0.003}><Metal tone="white" /></Slab>}
              </group>
            ))}
          </group>
        ))}
        <Bolts at={([[1, 1], [1, -1], [-1, 1], [-1, -1]] as const).map(([x, y]): Vec3 => [x * 0.7, y * 0.7, 0.016])} radius={0.034} height={0.03} axis="z"><Metal tone="steel" /></Bolts>
      </group>
    </Turning>
  );
}

/** The circuit seen from above: a ring of current with a gap. After a press, everything goes through the gap at once. */
const Circuit = card({
  size: 0.4, solid: true, flat: true,
  paint: /* glsl */ `
    float bar(vec2 p, vec2 half_) { vec2 q = abs(p) - half_; return max(q.x, q.y); }
    vec4 paint(vec2 p) {
      vec3 metal = mix(vec3(0.50, 0.62, 0.62), vec3(0.72, 0.80, 0.76), 0.5 + 0.5 * sin(p.x * 3.0 + p.y * 5.0));
      float d = 1.0;
      vec2 q = abs(p);
      // Pads along the edge, each with a line that leads inwards.
      vec2 e = q.x > q.y ? p : p.yx; e.x = abs(e.x);
      float k = clamp(floor(e.y / 0.2262 + 0.5), -4.0, 4.0), y = k * 0.2262;
      d = min(d, bar(e - vec2(0.93, y), vec2(0.045, 0.07)));
      float bend = mix(y, y * 0.62, smoothstep(0.86, 0.70, e.x));
      d = min(d, max(abs(e.y - bend) - 0.011, max(0.62 - e.x, e.x - 0.9)));
      // Combs: two hands of fine fingers that do not touch.
      vec2 c = q - vec2(0.60, 0.60);
      float finger = abs(fract(c.x * 13.0) - 0.5) / 13.0;
      d = min(d, max(finger - 0.013, bar(c, vec2(0.115, 0.095))));
      d = min(d, bar(vec2(c.x, abs(c.y) - 0.105), vec2(0.13, 0.013)));
      // A line that winds: it stores the tone the circuit is read with.
      vec2 w = p - vec2(0.0, -0.66);
      float wind = abs(abs(fract(w.x * 5.0) - 0.5) - 0.25) / 5.0;
      d = min(d, max(wind - 0.008, bar(w, vec2(0.4, 0.07))));
      float r = length(p), a = atan(p.y, p.x);
      float ring = abs(r - 0.40) - 0.062;
      float gap = abs(p.x) - 0.026;
      bool top = p.y > 0.0;
      float body = top ? max(ring, -gap) : ring;
      d = min(d, body);
      float edge = smoothstep(0.004, -0.002, d);
      vec3 col = metal * (0.30 + 0.35 * smoothstep(0.0, -0.02, d));
      float t = poked < 6.0 ? poked : -1.0;
      float through = t > 0.8 ? exp(-(t - 0.8) * 0.7) : 0.0;
      float inRing = smoothstep(0.004, -0.004, ring);
      // The current: many fine lines that run together.
      float lanes = 0.55 + 0.45 * cos((r - 0.40) * 320.0);
      float slow = pow(0.5 + 0.5 * sin(a * 5.0 + time * 1.4), 3.0), rush = pow(0.5 + 0.5 * cos(a * 2.0 - time * 11.0), 5.0);
      vec3 flow = vec3(0.20, 0.85, 0.78) * lanes * (0.22 + 0.55 * slow) * (1.0 - through) + vec3(1.0, 0.72, 0.32) * lanes * through * (0.5 + rush * 3.0);
      col += flow * inRing * (top ? smoothstep(-0.003, 0.004, gap) : 1.0);
      // The wall in the gap, thinner than a thousandth of a hair.
      float wall = top ? smoothstep(0.004, -0.004, max(ring, gap)) : 0.0;
      col = mix(col, vec3(0.75, 0.20, 0.03) * (0.5 + 0.3 * sin(time * 5.0)) + vec3(1.0, 0.85, 0.5) * through * 4.0, wall);
      vec2 g = p - vec2(0.0, 0.40);
      vec3 glow = vec3(1.0, 0.62, 0.25) * through * exp(-length(g) * 6.0) * 1.2 + vec3(0.15, 0.7, 0.65) * (1.0 - through) * exp(-length((g - vec2(0.075 + 0.02 * sin(time * 5.0), 0.0)) * vec2(1.0, 0.7)) * 22.0) * 0.8;
      float cover = max(edge, wall);
      return vec4(mix(glow, col + glow, cover), max(cover, clamp(max(glow.r, glow.g), 0.0, 1.0)));
    }`,
});

/** The cold around it. */
const Glow = volume({
  radius: 1, steps: 22, at: [0, 0.1, 0],
  look: 'vec4 look(vec3 p) { vec4 n = soft(p * 0.6 + vec3(0.0, time * 0.01, 0.0)), m = fine(p * 0.6 + n.xyz * 0.2); float here = exp(-abs(p.y) * 5.0) * smoothstep(1.0, 0.3, length(p)) * step(0.0, p.y) * pow(n.r * m.g * 2.2, 2.0); return vec4(vec3(0.25, 0.62, 0.60) * here * 0.7, here * 0.3); }',
});

export const Chip = together(Board, Glow);
