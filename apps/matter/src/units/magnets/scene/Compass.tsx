import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Metal, planet, Round, threads, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

const EARTH = 0.56;
const Globe = planet({ radius: EARTH, spin: 0, ground: { colours: ['#06303d', '#0c5a66', '#4f7a52', '#dfe9e2'], kind: 'rough', scale: 0.9, shine: 0.5 }, air: { colour: '#5aa9ff', amount: 0.9 } });
const Field = threads({
  count: 128, points: 90, width: 0.004, strength: 1.2, colour: '#94d2bd',
  path: `vec3 path(float s, float id) {
    float ring = mod(id, 4.0), turn = floor(id / 4.0) / 32.0 * 6.2832 + ring * 0.05, size = 0.72 + ring * 0.24;
    float first = asin(sqrt(${EARTH} / size)), a = mix(first, 3.14159 - first, s), r = size * sin(a) * sin(a);
    float run = fract(s * 1.5 - time * 0.13 + luck.x);
    vTint.a = 0.10 + 0.8 * pow(run, 6.0);
    return vec3(r * sin(a) * cos(turn), -r * cos(a), r * sin(a) * sin(turn));
  }`,
});

/** The Earth with the lines of its field, and a compass that walks from the equator to the pole. */
export function CompassWalk(props: ThingProps) {
  const [walk, needle] = [useRef<Group>(null), useRef<Group>(null)];
  useFrame(() => {
    const { dial, time } = props.controls.current;
    const up = dial * (Math.PI / 2) * 0.97;
    walk.current?.rotation.set(-up, 0, 0);
    // The needle follows the line it stands on: flat at the equator, straight down at the pole.
    needle.current?.rotation.set(-Math.atan2(2 * Math.sin(up), Math.cos(up)) + 0.03 * Math.sin(time * 2.2), 0, 0);
  });
  return (
    <Turning {...props}>
      <Globe {...props} />
      <Field {...props} />
      <group rotation-y={0.55}>
        <group ref={walk}>
          <group position={[0, 0, EARTH + 0.10]}>
            <group rotation-x={Math.PI / 2}>
              <Round points={[[0, -0.03], [0.17, -0.03], [0.185, -0.01], [0.185, 0.025], [0.165, 0.03], [0.16, 0.0], [0, 0.0]]}><Metal tone="brass" /></Round>
            </group>
            <group ref={needle} position={[0, 0, 0.16]}>
              <mesh position={[0, 0.075, 0]}><coneGeometry args={[0.024, 0.15, 4]} /><meshPhysicalMaterial color="#e04a2c" emissive="#a02a10" emissiveIntensity={0.5} roughness={0.35} /></mesh>
              <mesh position={[0, -0.075, 0]} rotation-x={Math.PI}><coneGeometry args={[0.024, 0.15, 4]} /><meshPhysicalMaterial color="#e6efe9" roughness={0.35} /></mesh>
            </group>
          </group>
        </group>
      </group>
    </Turning>
  );
}
