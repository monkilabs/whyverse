import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { LONGEST_STEP, planet } from '@stage/things';
import type { ThingProps } from '@stage';

/** Its size is right, its distance is not: it would be 60 Earth radii. */
const Body = planet({ map: 'moon', relief: 2.6, radius: 0.273, spin: 0 });
const DISTANCE = 1.95;
const SECONDS_PER_ORBIT = 90;

export function Moon(props: ThingProps) {
  const orbit = useRef<Group>(null);
  useFrame((_, delta) => {
    if (orbit.current && props.controls.current.moving) orbit.current.rotation.y += (Math.min(delta, LONGEST_STEP) * Math.PI * 2) / SECONDS_PER_ORBIT;
  });
  return (
    // Its path leans by about 5 degrees.
    <group rotation-z={(-5 * Math.PI) / 180}>
      <group ref={orbit} rotation-y={0.695}>
        <group position={[DISTANCE, 0, 0]}>
          {/* The hand turns Earth, not the Moon. */}
          <Body {...props} current={false} />
        </group>
      </group>
    </group>
  );
}
