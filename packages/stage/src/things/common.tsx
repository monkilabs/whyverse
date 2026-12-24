import { createContext, useContext, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { NoColorSpace, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3, type Group, type Texture } from 'three';
import { clamp, LONGEST_STEP } from '../shader';
import { files } from '../files';
import type { Controls, ThingProps, Vec3 } from '../types';

/** Where the light of the solar system comes from: a little from the front, so that we see more day than night. */
export const SUNLIGHT = new Vector3(-0.88, 0.3, 0.33).normalize();

/** Its own copy, because the loader hands the same picture to everybody who asks for the file. */
export function useMap(name: string, data = false): Texture {
  const map = useLoader(TextureLoader, `${files.root}/space/maps/${name}.webp`);
  return useMemo(() => {
    const own = map.clone();
    own.colorSpace = data ? NoColorSpace : SRGBColorSpace;
    own.anisotropy = 8;
    // Some maps slide around: past the right edge, the map starts again.
    own.wrapS = RepeatWrapping;
    own.needsUpdate = true;
    return own;
  }, [map, data]);
}

/** How strong a press still is: it rises, stays and fades. 0 before and after. */
export function pulse(poked: number, up: number, stay: number, down: number): number {
  return clamp(poked / up) * clamp((up + stay + down - poked) / down);
}

interface TurnProps {
  controls: RefObject<Controls>;
  current: boolean;
  /** Turns per minute by itself. */
  spin?: number;
  start?: number;
  /** Makes the visitor's hand turn it the other way: for a planet that stands on its head. */
  flipped?: boolean;
  children: ReactNode;
}

/** True for what is inside something that turns: the hand turns that as a whole, and its parts not once more. */
const Carried = createContext(false);

/** Turns with time, and with the visitor's hand while the camera is at it. */
export function Turning({ controls, current, spin = 0, start = 0, flipped = false, children }: TurnProps) {
  const group = useRef<Group>(null);
  const carried = useContext(Carried);
  useFrame((_, delta) => {
    if (!group.current) return;
    const { moving, turned } = controls.current;
    if (moving) group.current.rotation.y += Math.min(delta, LONGEST_STEP) * spin * ((Math.PI * 2) / 60);
    if (current && !carried) group.current.rotation.y += flipped ? -turned : turned;
  });
  return (
    <Carried value={true}>
      <group ref={group} rotation-y={start}>{children}</group>
    </Carried>
  );
}

/** A thin round stick from one point to another. */
export function Rod({ from, to, width, colour = '#b9b6ab', glow = false }: { from: Vec3; to: Vec3; width: number; colour?: string; glow?: boolean }) {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const length = Math.hypot(dx, dy, dz);
  // A cylinder stands along y. Turn it so that it lies along the way from one end to the other.
  return (
    <group position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]} rotation={[Math.acos(dy / length), Math.atan2(dx, dz), 0, 'YXZ']}>
      <mesh>
        <cylinderGeometry args={[width, width, length, 10]} />
        {glow ? <meshBasicMaterial color={colour} /> : <meshStandardMaterial color={colour} roughness={0.6} />}
      </mesh>
    </group>
  );
}

type Part = (props: ThingProps) => ReactNode;

/**
 * Puts things into one scene, each in its place, and the hand turns each by itself. For a planet and the star
 * that shines on it: if they turned as one, the light would no longer come from the star. Mostly it is `together` that you want.
 */
export function beside(...parts: Part[]) {
  return function Beside(props: ThingProps) {
    return parts.map((Each, index) => <Each key={index} {...props} />);
  };
}

/** Leaves a thing where it is, whatever the hand does. */
export function held(Thing: Part) {
  return function Held(props: ThingProps) {
    return <Carried value={true}><Thing {...props} /></Carried>;
  };
}

/** Puts things into one scene, and the hand turns them as one, also those that don't know about it. */
export function together(...parts: Part[]) {
  return function Together(props: ThingProps) {
    return (
      <Turning controls={props.controls} current={props.current}>
        {parts.map((Each, index) => <Each key={index} {...props} />)}
      </Turning>
    );
  };
}
