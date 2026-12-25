import { Pipe, specks, threads, together, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const WAY: Vec3[] = [[-1.5, -0.42, 0.1], [-1.02, -0.40, 0.1], [-0.52, 0.12, 0.0], [-0.10, 0.52, -0.1], [0.34, 0.28, 0.0], [0.30, -0.22, 0.12], [-0.12, -0.34, 0.2], [-0.02, -0.66, 0.1], [0.52, -0.62, 0.0], [0.98, -0.12, 0.0], [1.5, 0.18, 0.05]];
/** The same curve for the graphics chip: how a smooth line runs through these points. */
const CURVE = `
  vec3 knot(int i) { ${WAY.map(([x, y, z], i) => `if (i == ${i}) return vec3(${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)});`).join(' ')} return vec3(0.0); }
  vec3 curve(float s) {
    float t = clamp(s, 0.0, 0.9999) * ${(WAY.length - 1).toFixed(1)}; int i = int(floor(t)); float f = fract(t);
    vec3 a = knot(max(i - 1, 0)), b = knot(i), c = knot(i + 1), d = knot(min(i + 2, ${WAY.length - 1}));
    if (i == 0) a = 2.0 * b - c; if (i == ${WAY.length - 2}) d = 2.0 * c - b;
    return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - a - 3.0 * c + d) * f * f * f);
  }
  /* The flash: where it is, from 0 to 1. Now and then one comes by itself. */
  float head() { return poked < 6.0 ? poked * 0.34 : fract(time * 0.06 + 0.02) * 1.6; }
`;
const [WIDE, SKIN] = [0.062, 0.115];

function Glass(props: ThingProps) {
  return (
    <Turning {...props}>
      <Pipe through={WAY} width={SKIN} segments={260}><meshPhysicalMaterial color="#9fdbe0" transparent opacity={0.13} roughness={0.05} clearcoat={1} depthWrite={false} /></Pipe>
      <Pipe through={WAY} width={WIDE} segments={260}><meshPhysicalMaterial color="#dff6f6" transparent opacity={0.16} roughness={0.02} clearcoat={1} depthWrite={false} /></Pipe>
    </Turning>
  );
}
/** Light goes from wall to wall and never out. */
const Rays = threads({
  count: 16, points: 420, width: 0.0052, strength: 2.4, colour: (_, id) => (id % 3 ? '#8fe0ff' : '#ffffff'), helpers: CURVE,
  path: `vec3 path(float s, float id) {
    vec3 p = curve(s), way = normalize(curve(min(s + 0.004, 0.999)) - curve(max(s - 0.004, 0.0)));
    vec3 a = normalize(cross(way, vec3(0.12, 0.2, 1.0))), b = cross(way, a);
    float turn = id * 0.3927 * 2.0, bounce = abs(fract(s * (26.0 + mod(id, 4.0) * 3.0) + luck.x) * 2.0 - 1.0) * 2.0 - 1.0;
    float h = head(), wake = exp(-max(h - s, 0.0) * 13.0) * step(s, h);
    vTint.a = 0.10 + 1.0 * wake * smoothstep(1.55, 1.1, h); wide = 0.8 + 1.0 * wake;
    return p + (a * cos(turn) + b * sin(turn)) * bounce * ${(WIDE * 0.9).toFixed(4)};
  }`,
});
const Flash = specks({
  count: 3, make: (_, i) => ({ at: [0, 0, 0], colour: ['#ffffff', '#9fe4ff', '#4ab4ff'][i] ?? '#fff', size: [0.10, 0.32, 0.9][i] ?? 0.1, strength: [5, 1.3, 0.45][i] ?? 1 }),
  move: `${CURVE} vec3 move(vec3 p) { float h = head(); vTint.a *= step(h, 1.0) * smoothstep(0.0, 0.03, h); return curve(h); }`,
});
export const Fibre = together(Glass, Rays, Flash);
