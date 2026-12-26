import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Matrix4, Quaternion, Vector3, type Group, type MeshPhysicalMaterial } from 'three';
import { Bolts, clamp, Frame, Metal, Round, Slab, specks, star, threads, Turning, useDrawing } from '@stage/things';
import type { Controls, ThingProps, Vec3 } from '@stage';

/**
 * LISA, and the way to it. The left half of the dial comes 90 times closer, from Earth's path around the Sun to the triangle.
 * All distances there are true to scale: the triangle is a 60th of the way to the Sun wide, and a third of that way behind us.
 * The right half flies into one of the three, which are drawn far too big.
 */
const PATH = 0.86;
const CLOSER = 90;
const INTO = 4.7;
const onPath = (degrees: number) => new Vector3(Math.cos((degrees * Math.PI) / 180), 0, -Math.sin((degrees * Math.PI) / 180)).multiplyScalar(PATH);
const LISA = onPath(-100);
const EARTH = onPath(-80);

/** From 0 to 1 between two values, without a jerk. */
const smooth = (from: number, to: number, x: number) => { const t = clamp((x - from) / (to - from)); return t * t * (3 - 2 * t); };

/** The triangle leans by 60 degrees, so from where we stand we look straight at it. */
const FACE = new Vector3(0.1, 0.55, 0.85).normalize();
const ACROSS = new Vector3(0, 1, 0).cross(FACE).normalize();
const UP = FACE.clone().cross(ACROSS);
const SIDE = (PATH / 60) * CLOSER;
const CORNERS = [90, 210, 330].map((degrees) => {
  const turn = (degrees * Math.PI) / 180;
  return ACROSS.clone().multiplyScalar(Math.cos(turn)).add(UP.clone().multiplyScalar(Math.sin(turn))).multiplyScalar(SIDE / Math.sqrt(3));
}) as [Vector3, Vector3, Vector3];

const glsl = (at: Vector3) => `vec3(${at.toArray().map((n) => n.toFixed(5)).join(', ')})`;
/** The same journey for the graphics chip and, below, for the models. */
const JOURNEY = /* glsl */ `
  float nearer() { return clamp(dial * 2.0, 0.0, 1.0); }
  float into() { return smoothstep(0.0, 1.0, clamp(dial * 2.0 - 1.0, 0.0, 1.0)); }
  const vec3 LISA = ${glsl(LISA)};
  vec3 onPath(vec3 p) { float a = nearer(); return (p - LISA) * pow(${CLOSER}.0, a) + LISA * pow(1.0 - a, 1.5); }
  vec3 corner(float k) { return k < 0.5 ? ${glsl(CORNERS[0])} : k < 1.5 ? ${glsl(CORNERS[1])} : ${glsl(CORNERS[2])}; }
  /* A place in the triangle. A wave makes it a little longer and narrower, and the other way round. */
  vec3 inTriangle(vec3 p) {
    float a = nearer(), b = into(), wave = 0.03 * sin(time * 1.1) * (1.0 - b);
    vec3 across = ${glsl(ACROSS)}, up = ${glsl(UP)};
    p += across * dot(p, across) * wave - up * dot(p, up) * wave;
    p = p * pow(${CLOSER}.0, a - 1.0) + LISA * pow(1.0 - a, 1.5);
    return (p - corner(0.0) * step(0.001, b)) * pow(${INTO.toFixed(1)}, b) + corner(0.0) * (1.0 - b) * step(0.001, b);
  }
`;

const SUN = star({ radius: 0.085, colours: ['#a23a05', '#f07a12', '#ffe0a0'], glow: ['#ffb45a', '#ff7a1a'], bubbles: 1.6, activity: 0.3, reach: 3 });

/** Earth's path around the Sun. The glints run the way that all of them fly. */
const RING = threads({
  count: 1, points: 700, width: 0.0045, strength: 1.4, colour: '#94d2bd', helpers: JOURNEY,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = -s * 6.2832;
      vec3 p = onPath(vec3(cos(a), 0.0, sin(a)) * ${PATH});
      float glint = pow(0.5 + 0.5 * cos(s * 6.2832 * 5.0 - time * 0.9), 14.0);
      vTint.a = (0.45 + 0.55 * glint) * smoothstep(0.75, 0.45, nearer()) * smoothstep(1.02, 0.86, length(p.xy * vec2(1.0, 0.8)));
      return p;
    }`,
});
/** Earth, and a glow that shows where the triangle is while it is still too small to see. */
const PLACES = specks({
  count: 2, solid: true, shine: 0.5, noise: true,
  skin: 'vec3 skin(vec3 n, float seed, vec3 colour) { float land = smoothstep(0.5, 0.56, fbm(n * 2.3 + 4.0)); float cloud = smoothstep(0.5, 0.7, fbm(n * 4.0 + 9.0)); return mix(mix(colour, vec3(0.16, 0.30, 0.12), land), vec3(0.95), cloud * 0.8); }',
  make: (_, i) => ({ at: EARTH.toArray() as Vec3, colour: '#0f5a9c', size: i ? 0 : 0.1 }),
  move: `${JOURNEY} vec3 move(vec3 p) { vec3 q = onPath(p); grow = smoothstep(0.95, 0.6, q.x); vTint.a = step(0.02, grow); return q; }`,
});
const HERE = specks({
  count: 2,
  make: (_, i) => ({ at: LISA.toArray() as Vec3, colour: i ? '#ff7a4a' : '#ffffff', size: i ? 0.12 : 0.03, strength: i ? 0.8 : 2.2 }),
  move: `${JOURNEY} vec3 move(vec3 p) { vTint.a *= smoothstep(0.8, 0.4, nearer()) * (0.75 + 0.25 * sin(time * 2.2)); return onPath(p); }`,
});

/** Laser light runs along each side, both ways. */
const LASERS = threads({
  count: 3 * 14, points: 160, width: 0.0042, strength: 2.5, colour: '#ff4a24', helpers: JOURNEY,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float side = mod(id, 3.0), a = luck.x * 6.2832, r = sqrt(luck.y) * 0.007, back = luck.z > 0.5 ? 1.0 : -1.0;
      vec3 from = corner(side), to = corner(mod(side + 1.0, 3.0)), way = normalize(to - from), beside_ = cross(way, ${glsl(FACE)});
      vec3 p = inTriangle(mix(from, to, s) + (beside_ * cos(a) + ${glsl(FACE)} * sin(a)) * r);
      // The light comes to the cubes, and goes no farther.
      float reach = min(s, 1.0 - s) * ${SIDE.toFixed(3)};
      float along = s * ${SIDE.toFixed(3)} * pow(${INTO.toFixed(1)}, into());
      vTint.a = (0.28 + 0.72 * pow(0.5 + 0.5 * sin(along * 26.0 + back * time * 5.0 + luck.w * 2.0), 3.0)) * smoothstep(0.3, 0.7, nearer()) * smoothstep(1.02, 0.82, length(p)) * step(0.086, reach);
      return p;
    }`,
});

/** Towards the two others, seen from one of them: 30 degrees to either side of straight ahead (x). */
const SIDES = [1, -1].map((side) => ({ side, turn: (-side * Math.PI) / 6, ahead: (far: number): Vec3 => [Math.cos(Math.PI / 6) * far, 0, side * Math.sin(Math.PI / 6) * far] }));
const WALL = [[0, -0.034], [0.128, -0.034], [0.134, -0.028], [0.134, 0.03], [0.127, 0.03], [0.127, -0.026], [0, -0.026]] as const;
const FLOOR = [[0, -0.024], [0.124, -0.024], [0.1255, -0.022], [0.1255, 0.0295]] as const;
const FEET: Vec3[] = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i * 1.0472 + 1.05) * 0.142, 0.002, Math.sin(i * 1.0472 + 1.05) * 0.142]);

/** One of the three: a flat drum in gold foil, with a lid of solar cells and two telescopes. */
function Craft({ controls }: { controls: RefObject<Controls> }) {
  const lid = useRef<Group>(null);
  const cells = useRef<MeshPhysicalMaterial>(null);
  const shell = useRef<Group>(null);
  const grid = useDrawing((pen) => {
    pen.fillStyle = '#0b2f55'; pen.fillRect(-1, -1, 2, 2);
    pen.strokeStyle = '#7fb0c8'; pen.lineWidth = 0.008;
    for (let i = -9; i <= 9; i++) { pen.beginPath(); pen.moveTo(i / 9, -1); pen.lineTo(i / 9, 1); pen.moveTo(-1, i / 9); pen.lineTo(1, i / 9); pen.stroke(); }
  }, true);
  useFrame(() => {
    const { dial, time } = controls.current;
    const much = smooth(0.62, 0.95, dial);
    if (lid.current && cells.current) {
      lid.current.visible = much < 0.75;
      lid.current.position.y = 0.036 + much * 0.16;
      cells.current.opacity = clamp(1 - much * 1.4);
    }
    // The craft trembles and steers. The cubes inside stay where they are.
    shell.current?.position.set(Math.sin(time * 1.3) * 0.0035 * much, Math.sin(time * 0.9 + 1) * 0.002 * much, Math.cos(time * 1.7) * 0.0035 * much);
  });
  return (
    <>
      <group ref={shell}>
        <Round points={WALL} segments={96}><Metal tone="gold" side={2} roughness={0.55} envMapIntensity={0.55} /></Round>
        {/* Dark inside, so that the cubes stand out. */}
        <Round points={FLOOR} segments={96}><Metal tone="black" side={2} roughness={0.7} /></Round>
        <group ref={lid}>
          <mesh rotation-x={-Math.PI / 2} castShadow>
            <circleGeometry args={[0.121, 72]} />
            <meshPhysicalMaterial ref={cells} map={grid} transparent roughness={0.25} metalness={0.3} clearcoat={1} side={2} />
          </mesh>
        </group>
        <Bolts at={FEET} radius={0.006} height={0.022} sides={16}><Metal tone="dull" /></Bolts>
        {/* The electronics, behind the cubes. */}
        <Slab size={[0.05, 0.03, 0.034]} position={[-0.075, -0.008, 0.045]} corner={0.004} bevel={0.002}><Metal tone="teal" /></Slab>
        <Slab size={[0.045, 0.024, 0.05]} position={[-0.08, -0.011, -0.03]} corner={0.004} bevel={0.002}><Metal tone="dull" /></Slab>
        <Slab size={[0.024, 0.034, 0.024]} position={[-0.035, -0.006, 0.085]} corner={0.004} bevel={0.002}><Metal tone="copper" /></Slab>
        {SIDES.map(({ side, turn, ahead }) => (
          <group key={side}>
            <group position={ahead(0.128)} rotation-y={turn}>
              <group rotation-z={-Math.PI / 2}>
                <Round points={[[0.021, -0.012], [0.026, -0.012], [0.026, 0.04], [0.029, 0.042], [0.029, 0.05], [0.0235, 0.05], [0.021, 0.036], [0.021, -0.012]]} segments={48}><Metal tone="white" side={2} /></Round>
              </group>
            </group>
            <group position={ahead(0.07)} rotation-y={turn}>
              <Slab size={[0.054, 0.054, 0.004]} position={[0, -0.023, 0]} rotation={[-Math.PI / 2, 0, 0]} corner={0.004} bevel={0.0015}><Metal tone="dull" /></Slab>
              {/* The housing. It is open to the front, where the light comes in, and never touches the cube. */}
              <Frame size={[0.049, 0.049, 0.003]} border={0.004} corner={0.003} bevel={0.0008} position={[0, 0.003, 0.023]}><Metal tone="steel" /></Frame>
              <Frame size={[0.049, 0.049, 0.003]} border={0.004} corner={0.003} bevel={0.0008} position={[0, 0.003, -0.023]}><Metal tone="steel" /></Frame>
              <Frame size={[0.049, 0.049, 0.003]} border={0.004} corner={0.003} bevel={0.0008} position={[-0.023, 0.003, 0]} rotation={[0, Math.PI / 2, 0]}><Metal tone="steel" /></Frame>
            </group>
          </group>
        ))}
      </group>
      {SIDES.map(({ side, turn, ahead }) => (
        <group key={side} position={ahead(0.07)} rotation-y={turn}>
          <Slab size={[0.032, 0.032, 0.032]} position={[0, 0.003, 0]} corner={0.0025} bevel={0.0018}><Metal tone="gold" roughness={0.38} emissive="#7a4a08" emissiveIntensity={0.55} /></Slab>
        </group>
      ))}
    </>
  );
}

export function Lisa(props: ThingProps) {
  const crafts = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null)] as const;
  const sun = useRef<Group>(null);
  const turns = useMemo(() => CORNERS.map((at) => {
    const ahead = at.clone().normalize().negate();
    return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(ahead, FACE, ahead.clone().cross(FACE)));
  }), []);
  useFrame(() => {
    const { dial, time } = props.controls.current;
    const [a, b] = [clamp(dial * 2), smooth(0, 1, dial * 2 - 1)];
    const rest = LISA.clone().multiplyScalar((1 - a) ** 1.5);
    if (sun.current) {
      sun.current.position.copy(LISA).multiplyScalar(-(CLOSER ** a)).add(rest);
      sun.current.visible = sun.current.position.length() < 2.4;
    }
    const wave = 0.03 * Math.sin(time * 1.1) * (1 - b);
    const first = CORNERS[0];
    CORNERS.forEach((corner, i) => {
      const craft = crafts[i]?.current;
      if (!craft) return;
      const at = corner.clone().addScaledVector(ACROSS, corner.dot(ACROSS) * wave).addScaledVector(UP, -corner.dot(UP) * wave).multiplyScalar(CLOSER ** (a - 1)).add(rest);
      if (b > 0) at.sub(first).multiplyScalar(INTO ** b).addScaledVector(first, 1 - b);
      craft.position.copy(at);
      const size = smooth(0.45, 0.95, a) * INTO ** b * (i === 0 ? 1 : 1 - smooth(0, 0.3, b));
      craft.visible = size > 0.01;
      craft.scale.setScalar(Math.max(size, 0.01));
    });
  });
  return (
    <Turning {...props}>
      <group ref={sun}><SUN {...props} /></group>
      <RING {...props} />
      <PLACES {...props} />
      <HERE {...props} />
      <LASERS {...props} />
      {crafts.map((craft, i) => <group key={i} ref={craft} quaternion={turns[i]!}><Craft controls={props.controls} /></group>)}
    </Turning>
  );
}
