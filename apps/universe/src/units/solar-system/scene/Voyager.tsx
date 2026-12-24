'use client';

import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';
import { Bolts, Metal, Pipe, Rod, Round, Slab, threads, Turning, useDrawing } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const TURN = Math.PI * 2;

/** Its call home: rings of radio that leave the dish. */
const Call = threads({
  count: 14, points: 130, width: 0.008, strength: 2.2, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float far = poked - id * 0.17, a = s * 6.2832;
      vTint.a = far < 0.0 || far > 3.2 ? 0.0 : (1.0 - far / 3.2) * 0.8;
      float wide_ = 0.55 + far * 0.5;
      return vec3(cos(a) * wide_, 0.4 + far * 2.2, sin(a) * wide_);
    }`,
});

/** The cover of the golden record: circles and fine lines. A sign of its own, not a copy of the real drawing. */
const record = (pen: CanvasRenderingContext2D) => {
  pen.fillStyle = '#808080';
  pen.fillRect(-1, -1, 2, 2);
  pen.strokeStyle = '#ffffff';
  pen.lineWidth = 0.012;
  for (let r = 0.36; r < 0.92; r += 0.035) { pen.beginPath(); pen.arc(0, 0, r, 0, TURN); pen.stroke(); }
  pen.lineWidth = 0.03;
  for (const r of [0.1, 0.3, 0.95]) { pen.beginPath(); pen.arc(0, 0, r, 0, TURN); pen.stroke(); }
};

/** An arm of thin rods, as light as possible: three long ones, and short ones that hold them apart. */
function Truss({ from, to, parts, wide }: { from: Vec3; to: Vec3; parts: number; wide: number }) {
  const rods = useMemo(() => {
    const [a, b] = [new Vector3(...from), new Vector3(...to)];
    const way = b.clone().sub(a).normalize();
    const side = new Vector3(0, 1, 0).cross(way).normalize();
    const up = way.clone().cross(side);
    const at = (part: number, corner: number): Vec3 => {
      const point = a.clone().lerp(b, part / parts);
      const angle = (corner / 3) * TURN;
      return point.addScaledVector(side, Math.cos(angle) * wide).addScaledVector(up, Math.sin(angle) * wide).toArray();
    };
    const found: [Vec3, Vec3][] = [0, 1, 2].map((corner) => [at(0, corner), at(parts, corner)]);
    for (let part = 0; part < parts; part++) for (let corner = 0; corner < 3; corner++) found.push([at(part, corner), at(part + 1, (corner + 1) % 3)], [at(part, corner), at(part, (corner + 1) % 3)]);
    return found;
  }, [from, to, parts, wide]);
  return rods.map(([a, b], i) => <Rod key={i} from={a} to={b} width={i < 3 ? 0.0055 : 0.0032} colour="#a9b5b2" />);
}

const SIDES = Array.from({ length: 10 }, (_, i) => (i / 10) * TURN);

/** A model of Voyager 1: the dish, the body with its golden record, and the long arms. */
export function Voyager(props: ThingProps) {
  const { at } = props;
  const lines = useDrawing(record, false, 512);
  // Its dish points home, and next to the Sun is where home is from there.
  const pointing = useMemo(() => new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...at).negate().normalize()), [at]);

  return (
    <group quaternion={pointing}>
      <Call {...props} />
      <Turning {...props} spin={0.6} start={0.6}>
        {/* The dish, its rim and the ribs that carry it. */}
        <Round position={[0, 0.1, 0]} points={[...Array.from({ length: 16 }, (_, i): [number, number] => [(i / 15) * 0.92, (i / 15) ** 2 * 0.3]), [0.935, 0.31], [0.935, 0.295], ...Array.from({ length: 15 }, (_, i): [number, number] => [((14 - i) / 15) * 0.92, ((14 - i) / 15) ** 2 * 0.3 - 0.014])]} segments={128}><Metal tone="white" side={2} /></Round>
        {SIDES.map((a) => <Pipe key={a} through={[0.3, 0.5, 0.7, 0.9].map((r): Vec3 => [Math.cos(a) * r, 0.1 + (r / 0.92) ** 2 * 0.3 - 0.022, Math.sin(a) * r])} width={0.007} segments={12}><Metal tone="dull" /></Pipe>)}
        <Round position={[0, 0.52, 0]} points={[[0, 0.07], [0.06, 0.07], [0.1, 0.05], [0.115, 0.06], [0.115, 0.045], [0.06, -0.03], [0.05, -0.06], [0, -0.06]]} segments={64}><Metal tone="white" /></Round>
        <Round position={[0, 0.2, 0]} points={[[0, 0.09], [0.028, 0.09], [0.05, 0.02], [0.05, -0.09], [0, -0.09]]} segments={40}><Metal tone="gold" /></Round>
        {[0, 1, 2].map((leg) => { const a = (leg / 3) * TURN + 0.3; return <Rod key={leg} from={[Math.cos(a) * 0.55, 0.21, Math.sin(a) * 0.55]} to={[Math.cos(a) * 0.05, 0.5, Math.sin(a) * 0.05]} width={0.009} colour="#dfe2dc" />; })}
        {/* The body: ten boxes in a ring, wrapped in black foil and bright metal, with shutters that open when it gets warm. */}
        {SIDES.map((a, i) => (
          <group key={a} rotation-y={-a} position-y={-0.09}>
            <Slab size={[0.262, 0.24, 0.1]} position={[0, 0, 0.375]} corner={0.008} bevel={0.006}><Metal tone={i % 3 ? 'black' : 'dull'} /></Slab>
            {i % 3 === 0 && [-0.08, -0.04, 0, 0.04, 0.08].map((y) => <Slab key={y} size={[0.2, 0.03, 0.006]} position={[0, y, 0.43]} rotation={[0.35, 0, 0]} corner={0.002} bevel={0.001}><Metal tone="steel" /></Slab>)}
            <Bolts at={[[-0.115, 0.1, 0.43], [0.115, 0.1, 0.43], [-0.115, -0.1, 0.43], [0.115, -0.1, 0.43]]} radius={0.006} height={0.008} axis="z"><Metal tone="brass" /></Bolts>
          </group>
        ))}
        <mesh position-y={-0.12} castShadow><sphereGeometry args={[0.25, 64, 40]} /><Metal tone="gold" /></mesh>
        {/* The golden record. */}
        <group position={[0, -0.09, 0.446]} rotation-x={TURN / 4}>
          <Round points={[[0, 0.012], [0.112, 0.012], [0.118, 0.006], [0.118, -0.012]]} segments={80}><Metal tone="gold" /></Round>
          <mesh position-y={0.0135} rotation-x={-TURN / 4}><circleGeometry args={[0.11, 80]} /><meshPhysicalMaterial color="#e6a93f" metalness={1} roughness={0.24} bumpMap={lines} bumpScale={3} emissive="#7a4300" emissiveIntensity={0.25} /></mesh>
        </group>
        {/* The arm with the cameras. */}
        <Truss from={[0.42, -0.1, 0]} to={[1.3, -0.16, 0]} parts={8} wide={0.035} />
        <group position={[1.4, -0.2, 0]}>
          <Slab size={[0.18, 0.2, 0.16]} corner={0.012}><Metal tone="black" /></Slab>
          {([[0.03, -0.02, 0.055, 0.28], [-0.05, 0.05, 0.034, 0.2], [0.05, 0.075, 0.026, 0.16]] as const).map(([x, y, r, long]) => (
            <group key={x} position={[x, y, 0.08]} rotation-x={TURN / 4}>
              <Round points={[[0, 0], [r, 0], [r, long], [r * 1.12, long], [r * 1.12, long + 0.012], [r * 0.86, long + 0.012], [r * 0.86, long - 0.05], [0, long - 0.05]]} segments={40}><Metal tone="white" /></Round>
              <mesh position-y={long - 0.045} rotation-x={-TURN / 4}><circleGeometry args={[r * 0.85, 32]} /><meshPhysicalMaterial color="#04222c" roughness={0.03} clearcoat={1} /></mesh>
            </group>
          ))}
          <Slab size={[0.1, 0.12, 0.1]} position={[-0.02, -0.16, 0]} corner={0.01}><Metal tone="copper" /></Slab>
        </group>
        {/* The power units: heat from plutonium, with fins to get rid of what is left. */}
        <Truss from={[-0.42, -0.1, 0]} to={[-0.74, -0.18, 0]} parts={3} wide={0.035} />
        <group position={[-1.1, -0.27, 0]} rotation-z={TURN / 4 + 0.2}>
          {[-0.235, 0, 0.235].map((y) => (
            <group key={y} position-y={y}>
              <Round points={[[0, 0.105], [0.05, 0.105], [0.066, 0.095], [0.066, -0.095], [0.05, -0.105], [0, -0.105]]} segments={40}><Metal tone="black" /></Round>
              {[0, 1, 2, 3, 4, 5].map((i) => <Slab key={i} size={[0.26, 0.17, 0.007]} rotation={[0, (i / 6) * Math.PI, 0]} corner={0.006} bevel={0.002}><Metal tone="black" /></Slab>)}
            </group>
          ))}
        </group>
        {/* The long arm that measures magnetic fields, and two antennas like whiskers. */}
        <Truss from={[-0.22, -0.18, -0.32]} to={[-1.2, -0.3, -2.6]} parts={26} wide={0.03} />
        <Slab size={[0.09, 0.07, 0.07]} position={[-1.21, -0.3, -2.64]} corner={0.01}><Metal tone="gold" /></Slab>
        <Rod from={[0.12, -0.2, 0.35]} to={[1.5, -1.2, 1.5]} width={0.006} colour="#c39a52" />
        <Rod from={[-0.12, -0.2, 0.35]} to={[-1.5, -1.2, 1.5]} width={0.006} colour="#c39a52" />
      </Turning>
    </group>
  );
}
