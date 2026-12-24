import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Bolts, clamp, Metal, Pipe, Rod, Round, Slab, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

/** Three rings of hexagons, with the middle one left out: 18 in all. */
const SIZE = 0.165;
const TILES: Vec3[] = [];
for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2 && (q !== 0 || r !== 0)) TILES.push([SIZE * 1.5 * q, SIZE * Math.sqrt(3) * (r + q / 2), 0]);
const WING = SIZE * 2.4;
const TURN = Math.PI / 2;

function Tile({ at }: { at: Vec3 }) {
  // Each looks at the same point in front, so they lie in a very flat bowl.
  return (
    <group position={[at[0], at[1], (at[0] ** 2 + at[1] ** 2) * 0.16]} rotation={[-at[1] * 0.3, at[0] * 0.3, 0]}>
      <mesh rotation-x={TURN} rotation-y={Math.PI / 6} castShadow receiveShadow>
        <cylinderGeometry args={[SIZE * 0.972, SIZE * 0.965, 0.018, 6]} />
        <meshPhysicalMaterial color="#8f6016" roughness={0.42} metalness={0.9} emissive="#9a5a0a" emissiveIntensity={0.5} envMapIntensity={0.7} flatShading />
      </mesh>
      {/* Behind each: ribs, and motors that move it by less than a ten-thousandth of a hair. */}
      <mesh position-z={-0.022} rotation-x={TURN} rotation-y={Math.PI / 6}><cylinderGeometry args={[SIZE * 0.8, SIZE * 0.62, 0.028, 6]} /><Metal tone="dull" /></mesh>
      <Bolts at={[0, 1, 2].map((i): Vec3 => [Math.cos((i / 3) * TURN * 4) * 0.085, Math.sin((i / 3) * TURN * 4) * 0.085, -0.05])} radius={0.013} height={0.045} sides={12} axis="z"><Metal tone="steel" /></Bolts>
    </group>
  );
}

/** One sheet of the sunshield: a kite of foil, a little loose between its tips. */
function Sheet({ layer }: { layer: number }) {
  const small = 1 - layer * 0.028;
  const [long, wide] = [1.02 * small, 0.60 * small];
  return (
    <group position-y={-layer * 0.036}>
      {/* The two halves fall off from the middle, like a very flat roof. */}
      {[1, -1].map((side) => (
        <mesh key={side} rotation={[-TURN + side * 0.10, 0, 0]} position={[0, -0.02, 0]} castShadow receiveShadow>
          <Foil long={long} wide={wide} side={side} />
        </mesh>
      ))}
    </group>
  );
}
function Foil({ long, wide, side }: { long: number; wide: number; side: number }) {
  const corners = new Float32Array([-long, 0, 0, long, 0, 0, long * 0.52, -side * wide, 0, -long * 0.52, -side * wide, 0]);
  return (
    <>
      <bufferGeometry attach="geometry" onUpdate={(made) => made.computeVertexNormals()}>
        <bufferAttribute attach="attributes-position" args={[corners, 3]} />
        <bufferAttribute attach="index" args={[new Uint16Array(side > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]), 1]} />
      </bufferGeometry>
      <meshPhysicalMaterial color="#c4d0cd" metalness={0.7} roughness={0.34} emissive="#3d5a5c" emissiveIntensity={0.35} side={2} envMapIntensity={1.2} />
    </>
  );
}

/** The Webb telescope. The dial unfolds its wings, its sunshield and the arm that holds the small mirror. */
export function Webb(props: ThingProps) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const shield = useRef<Group>(null);
  const arm = useRef<Group>(null);
  useFrame(() => {
    const { dial } = props.controls.current;
    const part = (from: number, to: number) => clamp((dial - from) / (to - from));
    // First the shield, then the arm, then one wing after the other: as it really was.
    shield.current?.scale.set(0.16 + 0.84 * part(0, 0.35), 1, 0.3 + 0.7 * part(0.05, 0.4));
    arm.current?.scale.set(1, 1, 0.12 + 0.88 * part(0.35, 0.6));
    if (left.current) left.current.rotation.y = -(1 - part(0.6, 0.8)) * 1.75;
    if (right.current) right.current.rotation.y = (1 - part(0.75, 1)) * 1.75;
  });
  const middle = TILES.filter(([x]) => Math.abs(x) < WING);
  const wing = (side: number) => TILES.filter(([x]) => x * side >= WING);
  return (
    <Turning {...props} start={-0.25}>
      <group position-y={0.12} rotation-x={-0.12}>
        {middle.map((at) => <Tile key={at.join()} at={at} />)}
        {([[left, -1], [right, 1]] as const).map(([ref, side]) => (
          <group key={side} ref={ref} position-x={side * WING}>
            {wing(side).map((at) => <Tile key={at.join()} at={[at[0] - side * WING, at[1], 0]} />)}
            <Rod from={[side * 0.1, -0.42, -0.09]} to={[side * 0.1, 0.42, -0.09]} width={0.012} colour="#20343a" />
          </group>
        ))}
        {/* The dark frame behind the mirrors, and the opening in the middle through which the light goes to the cameras. */}
        <Slab size={[0.6, 1.1, 0.05]} position={[0, 0, -0.1]} corner={0.05}><Metal tone="black" /></Slab>
        <Slab size={[0.5, 0.62, 0.3]} position={[0, -0.05, -0.27]} corner={0.03} bevel={0.015}><Metal tone="black" /></Slab>
        <Round rotation={[TURN, 0, 0]} position={[0, 0, 0.02]} points={[[0.035, 0.16], [0.052, 0.16], [0.075, 0.0], [0.075, -0.05]]} segments={48}><Metal tone="black" /></Round>
        <group ref={arm}>
          {([[0, 0.66], [-0.52, -0.42], [0.52, -0.42]] as const).map(([x, y]) => (
            <group key={`${x}`}>
              <Rod from={[x, y, 0.0]} to={[x * 0.08, y * 0.08, 0.94]} width={0.0085} colour="#24383d" />
              <Rod from={[x * 0.55, y * 0.55, 0.39]} to={[x * 0.53, y * 0.53, 0.42]} width={0.016} colour="#c39a52" />
            </group>
          ))}
          <Round rotation={[-TURN, 0, 0]} position={[0, 0, 0.93]} points={[[0, 0.012], [0.07, 0.006], [0.076, 0.0], [0.076, -0.02], [0.05, -0.05], [0, -0.05]]} segments={56}><meshPhysicalMaterial color="#e8a93a" roughness={0.08} metalness={1} envMapIntensity={1.4} /></Round>
        </group>
      </group>
      <group ref={shield} position={[0, -0.60, 0]}>
        {[0, 1, 2, 3, 4].map((layer) => <Sheet key={layer} layer={layer} />)}
        <Rod from={[-1.0, -0.12, 0]} to={[1.0, -0.12, 0]} width={0.012} colour="#8b989a" />
        {([[0.52, 0.6], [-0.52, 0.6], [0.52, -0.6], [-0.52, -0.6]] as const).map(([x, z]) => <Rod key={`${x}${z}`} from={[x * 0.2, -0.13, 0]} to={[x * 1.02, -0.12, z]} width={0.007} colour="#8b989a" />)}
      </group>
      {/* The tower, and on the warm side the computer, the antenna and the solar panel. */}
      <Round position={[0, -0.47, -0.05]} points={[[0, 0.16], [0.06, 0.16], [0.06, -0.12], [0.1, -0.14], [0, -0.14]]} segments={40}><Metal tone="steel" /></Round>
      <Slab size={[0.4, 0.16, 0.34]} position={[0, -0.87, 0]} corner={0.02} bevel={0.012}><Metal tone="gold" /></Slab>
      <Slab size={[0.2, 0.56, 0.012]} position={[-0.42, -0.94, 0]} rotation={[TURN, 0, TURN]} corner={0.006}><meshPhysicalMaterial color="#0a2f44" roughness={0.12} metalness={0.5} clearcoat={1} /></Slab>
      <Round position={[0.12, -1.0, 0.05]} rotation={[Math.PI, 0, 0]} points={[[0, 0.02], [0.05, 0.03], [0.085, 0.06], [0.08, 0.062], [0.045, 0.036], [0, 0.026]]} segments={40}><Metal tone="white" side={2} /></Round>
      <Pipe through={[[0.2, -0.86, 0.1], [0.3, -0.84, 0.12], [0.32, -0.74, 0.08], [0.24, -0.66, 0.02]]} width={0.006}><Metal tone="copper" /></Pipe>
    </Turning>
  );
}
