import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Bolts, Metal, Round, specks, together } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const GAP = 0.094;
/** Rows of atoms under each other, shifted like oranges on a market stall. */
const SURFACE: Vec3[] = [0, 1].flatMap((layer) =>
  Array.from({ length: 25 }, (_, j) =>
    Array.from({ length: 25 }, (_, i): Vec3 => [(i - 12 + (j % 2) / 2 + layer * 0.5) * GAP, -layer * GAP * 0.816, (j - 12) * GAP * 0.866 + layer * GAP * 0.289])).flat(),
).filter(([x, , z]) => Math.hypot(x, z) < 1.04);

/** A metal, atom by atom. A few others lie on top. */
const Atoms = specks({
  count: SURFACE.length + 5, solid: true, shine: 0.8, noise: true, at: [0, -0.42, 0],
  make: (_, i) => {
    const guest = i - SURFACE.length;
    return guest >= 0
      ? { at: ([[-0.42, 0.075, -0.2], [0.33, 0.075, 0.4], [-0.1, 0.075, 0.5], [0.56, 0.075, -0.28], [-0.62, 0.075, 0.3]] as Vec3[])[guest] ?? [0, 0, 0], colour: '#2b8f97', size: 0.1 }
      : { at: SURFACE[i] ?? [0, 0, 0], colour: '#d1a052', size: 0.1 };
  },
  move: `vec3 move(vec3 p) {
    float r = length(p.xz);
    vTint.a = smoothstep(1.04, 0.9, r + 0.1 * noise(p * 7.0));
    vShade = (p.y < -0.02 ? 0.35 : 1.0) * mix(0.55, 1.0, smoothstep(1.0, 0.5, r));
    // The place under the tip is lit by what jumps there.
    float x = 0.42 * sin(time * 0.35);
    vShade += exp(-dot(p.xz - vec2(x, 0.12), p.xz - vec2(x, 0.12)) * 70.0) * (0.3 + 1.6 * dial) * step(-0.02, p.y);
    return p + 0.003 * vec3(sin(time * 9.0 + seed * 60.0), sin(time * 8.0 + seed * 90.0), cos(time * 10.0 + seed * 70.0));
  }`,
});

/** The tip: layers of 1, 3, 7, 12 … atoms. */
const TIP: Vec3[] = Array.from({ length: 9 }, (_, layer) => {
  const wide = layer * 0.042;
  const found: Vec3[] = [];
  for (let i = -7; i <= 7; i++)
    for (let j = -7; j <= 7; j++) {
      const at: Vec3 = [(i + j / 2 + (layer % 3) / 3) * GAP - (layer ? 0 : 0), layer * GAP * 0.8, (j + (layer % 3) / 3) * GAP * 0.866];
      if (Math.hypot(at[0], at[2]) <= wide + 0.012 || (layer === 0 && i === 0 && j === 0)) found.push(at);
    }
  return found;
}).flat();
const TipAtoms = specks({
  count: TIP.length, solid: true, shine: 0.9, make: (_, i) => ({ at: TIP[i] ?? [0, 0, 0], colour: i ? '#9fb3b2' : '#ee7a3a', size: 0.104 }),
  move: 'vec3 move(vec3 p) { vShade = mix(0.75, 1.0, smoothstep(0.7, 0.0, p.y)); return p; }',
});

/** A needle with one atom at its tip. It glides over the surface; the dial lowers it. */
function Tip(props: ThingProps) {
  const needle = useRef<Group>(null);
  useFrame(() => {
    const { time, dial } = props.controls.current;
    needle.current?.position.set(0.42 * Math.sin(time * 0.35), -0.33 + 0.42 + (0.09 - 0.42) * dial + 0.05, 0.12);
  });
  return (
    <group ref={needle}>
      <TipAtoms {...props} />
      <Round position={[0, 0.66, 0]} points={[[0.27, 0], [0.33, 0.12], [0.37, 0.26], [0.37, 0.3], [0, 0.3]]}><Metal tone="steel" /></Round>
      <Round position={[0, 1.0, 0]} points={[[0, -0.05], [0.4, -0.05], [0.42, -0.03], [0.42, 0.05], [0.4, 0.07], [0.24, 0.07], [0.24, 0.3], [0, 0.3]]}><Metal tone="black" /></Round>
      <Bolts at={Array.from({ length: 6 }, (_, i): Vec3 => [Math.cos((i / 6) * Math.PI * 2) * 0.33, 1.075, Math.sin((i / 6) * Math.PI * 2) * 0.33])} radius={0.026} height={0.02}><Metal tone="brass" /></Bolts>
    </group>
  );
}

export const Needle = together(Atoms, Tip);
