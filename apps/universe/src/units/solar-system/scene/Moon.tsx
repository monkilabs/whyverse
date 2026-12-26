import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, type Group } from 'three';
import { clamp, ease, isUpright, LONGEST_STEP, planet } from '@stage/things';
import type { ThingProps } from '@stage';
import { EARTH_DIAMETER_KM, MOON } from '../src/planets';

/** In Earth's radii, as all of the scene. */
const RADIUS = MOON.diameterKm / EARTH_DIAMETER_KM;
export const REAL_DISTANCE = MOON.distanceKm / (EARTH_DIAMETER_KM / 2);
/** The wide view goes as far as the Moon's other side. */
export const MOON_ENDS = REAL_DISTANCE + RADIUS;

/** Beside Earth, its size is right and its distance is not. The wide view puts it where it belongs. */
const Body = planet({ map: 'moon', relief: 2.6, radius: RADIUS, spin: 0 });
const DISTANCE = 1.95;
const SECONDS_PER_ORBIT = 90;
/** Its path leans by about 5 degrees. */
const LEAN = (-5 * Math.PI) / 180;

export function Moon(props: ThingProps) {
  const place = useRef<Group>(null);
  const orbit = useRef<Group>(null);
  const size = useThree((state) => state.size);
  const [here, there] = useMemo(() => [new Vector3(), new Vector3()], []);
  useFrame((_, delta) => {
    if (!place.current || !orbit.current) return;
    const { moving, wide } = props.controls.current;
    const turn = orbit.current.rotation;
    // In the wide view it stands still, so that it stays at its end of the line.
    if (moving && wide === 0) turn.y += (Math.min(delta, LONGEST_STEP) * Math.PI * 2) / SECONDS_PER_ORBIT;
    here.set(Math.cos(turn.y) * Math.cos(LEAN), Math.cos(turn.y) * Math.sin(LEAN), -Math.sin(turn.y));
    there.set(isUpright(size) ? 0 : 1, isUpright(size) ? 1 : 0, 0);
    // It moves away as the camera does (StageView.tsx): by the same factor in every moment.
    const share = ease(clamp(wide * 2));
    place.current.position.lerpVectors(here, there, share).normalize().multiplyScalar(DISTANCE * (REAL_DISTANCE / DISTANCE) ** share);
  });
  return (
    <group ref={place}>
      <group rotation-z={LEAN}>
        <group ref={orbit} rotation-y={0.695}>
          {/* The hand turns Earth, not the Moon. */}
          <Body {...props} current={false} />
        </group>
      </group>
    </group>
  );
}
