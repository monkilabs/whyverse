import { Metal, Pipe, Rod, Round, sheet, threads, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

const GLASS = { color: '#d9f2f4', transparent: true, opacity: 0.17, roughness: 0.04, clearcoat: 1, depthWrite: false, side: 2 } as const;

/** A cup that hangs in the air, so that one sees what drips from it. */
export function Cup(props: ThingProps) {
  return (
    <Turning {...props}>
      <Round points={[[0, -0.40], [0.36, -0.40], [0.40, -0.36], [0.40, 0.36], [0.425, 0.388], [0.45, 0.36], [0.45, -0.40], [0.38, -0.46], [0, -0.47]]}><meshPhysicalMaterial {...GLASS} /></Round>
      <Round points={[[0.452, 0.24], [0.475, 0.24], [0.475, 0.29], [0.452, 0.29], [0.452, 0.24]]}><Metal tone="steel" /></Round>
      {[0, 1, 2].map((i) => { const turn = (i / 3) * Math.PI * 2 + 0.5; return <Rod key={i} from={[Math.cos(turn) * 0.47, 0.27, Math.sin(turn) * 0.47]} to={[Math.cos(turn) * 0.14, 0.98, Math.sin(turn) * 0.14]} width={0.007} colour="#8b9aa0" />; })}
      <Round position={[0, 0.98, 0]} points={[[0, -0.02], [0.17, -0.02], [0.17, 0.02], [0, 0.02]]}><Metal tone="dull" /></Round>
    </Turning>
  );
}

/** A tube with a plug of powder in the middle, over a dish. */
export function Plug(props: ThingProps) {
  return (
    <Turning {...props}>
      <Round points={[[0.29, -0.24], [0.31, -0.24], [0.31, 0.88], [0.335, 0.91], [0.32, 0.92], [0.29, 0.88], [0.29, -0.24]]}><meshPhysicalMaterial {...GLASS} /></Round>
      {[0.12, -0.23].map((y) => <Round key={y} position={[0, y, 0]} points={[[0.312, -0.02], [0.345, -0.02], [0.345, 0.02], [0.312, 0.02], [0.312, -0.02]]}><Metal tone="brass" /></Round>)}
      <Round points={[[0, -0.90], [0.34, -0.90], [0.36, -0.87], [0.37, -0.55], [0.35, -0.55], [0.345, -0.86], [0, -0.875]]}><meshPhysicalMaterial {...GLASS} /></Round>
      <Pipe through={[[0.345, 0.12, 0], [0.5, 0.12, 0], [0.56, 0.05, 0], [0.56, -0.85, 0], [0.56, -0.93, 0]]} width={0.018}><Metal tone="dull" /></Pipe>
      <Round position={[0.1, -0.95, 0]} points={[[0, -0.02], [0.62, -0.02], [0.62, 0.02], [0, 0.02]]}><Metal tone="dull" /></Round>
    </Turning>
  );
}

const FAST = 'float fast() { return poked < 9.0 ? 0.35 + 0.65 * smoothstep(0.0, 1.2, poked) * smoothstep(9.0, 7.0, poked) : 0.35; }';
const Surface = sheet({
  size: 0.80, at: [0, 0.10, 0], lines: 0, colours: ['#04303f', '#0b5a70', '#7fd8ea'], high: 0.16,
  rise: `${FAST} float rise(vec2 p) { float r = length(p), a = atan(p.y, p.x), f = fast(); return -0.62 * f / (1.0 + r * r * 30.0) + 0.10 * f * r * r + 0.012 * f * sin(a * 3.0 + r * 13.0 - time * 5.0) * smoothstep(0.05, 0.4, r); }`,
});
const Streams = threads({
  count: 190, points: 70, width: 0.0055, strength: 1.6, colour: (random) => (random() < 0.7 ? '#8fe0ff' : '#e6fbff'), helpers: FAST,
  path: `vec3 path(float s, float id) {
    float f = fast(), r = 0.07 + 0.70 * pow(luck.x, 0.7), a = luck.y * 6.2832 + time * (0.10 + 0.12 / (r + 0.12)) + s * (0.16 + 0.32 / (r + 0.2));
    float R = r / 0.80, y = 0.80 * (-0.62 * f / (1.0 + R * R * 30.0) + 0.10 * f * R * R) + 0.012;
    vTint.a = s * s * (0.18 + 0.75 * f) * smoothstep(0.78, 0.70, r);
    return vec3(cos(a) * r, 0.10 + y, sin(a) * r);
  }`,
});
/** A tub in which it turns and turns. */
export function Tub(props: ThingProps) {
  return (
    <Turning {...props}>
      <Round points={[[0, -0.55], [0.74, -0.55], [0.80, -0.49], [0.81, 0.26], [0.84, 0.30], [0.87, 0.26], [0.865, -0.52], [0.78, -0.61], [0, -0.61]]}><meshPhysicalMaterial {...GLASS} opacity={0.13} /></Round>
      <Round points={[[0.812, 0.285], [0.84, 0.315], [0.868, 0.285], [0.84, 0.275], [0.812, 0.285]]}><Metal tone="steel" /></Round>
      <Round position={[0, -0.66, 0]} points={[[0, -0.03], [0.9, -0.03], [0.92, 0], [0.9, 0.03], [0, 0.03]]}><Metal tone="dull" /></Round>
      <Surface {...props} /><Streams {...props} />
    </Turning>
  );
}
