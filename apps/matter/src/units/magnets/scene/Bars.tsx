import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Metal, Slab, threads, together, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

/** How far the two halves are apart, from 0 to 1. */
const apart = (poked: number) => (poked < 7 ? Math.min(1, Math.max(0, poked / 0.7)) ** 0.6 * Math.min(1, Math.max(0, (7 - poked) / 1.2)) : 0);
const APART = 'float apart() { return poked < 7.0 ? pow(clamp(poked / 0.7, 0.0, 1.0), 0.6) * clamp((7.0 - poked) / 1.2, 0.0, 1.0) : 0.0; }';
const [NORTH, SOUTH] = ['#b8452f', '#5fb8a6'];

function Bar(props: ThingProps) {
  const [left, right] = [useRef<Group>(null), useRef<Group>(null)];
  // The new poles show on the cut ends.
  const [newSouth, newNorth] = [useRef<Group>(null), useRef<Group>(null)];
  useFrame(() => {
    const open = apart(props.current ? props.controls.current.poked : 1e6);
    left.current?.position.setX(-0.26 - open * 0.2);
    right.current?.position.setX(0.26 + open * 0.2);
    for (const pole of [newSouth.current, newNorth.current]) if (pole) pole.visible = open > 0.02;
  });
  const half = (colour: string) => <Slab size={[0.52, 0.24, 0.16]} corner={0.012} bevel={0.01}><Metal color={colour} metalness={0.35} roughness={0.35} /></Slab>;
  const end = (colour: string) => <Slab size={[0.262, 0.243, 0.163]} corner={0.012} bevel={0.01}><Metal color={colour} metalness={0.35} roughness={0.35} /></Slab>;
  return (
    <Turning {...props}>
      <group ref={left}>{half(NORTH)}<group ref={newSouth} position-x={0.13}>{end(SOUTH)}</group></group>
      <group ref={right}>{half(SOUTH)}<group ref={newNorth} position-x={-0.13}>{end(NORTH)}</group></group>
    </Turning>
  );
}

/** The lines around one long magnet, and around two short ones when it is cut. */
const Lines = threads({
  count: 132, points: 90, width: 0.0042, strength: 1.25, helpers: `${APART}
    /* A line from the north end of a bar to its south end: the field of a small magnet, r = L sin², stretched to the bar's length. */
    vec3 loop_(float s, float size, float turn, float half_, float middle) {
      float a = mix(0.10, 3.0416, s), r = size * sin(a) * sin(a);
      float x = -cos(a) * (r + half_), y = r * sin(a) + 0.02;
      return vec3(middle + x, y * cos(turn), y * sin(turn));
    }`,
  path: `vec3 path(float s, float id) {
    float open = apart(), ring = mod(id, 6.0), turn = floor(id / 6.0) / 22.0 * 6.2832 + ring * 0.4, size = 0.16 + ring * 0.15;
    vec3 one = loop_(s, size, turn, 0.50, 0.0);
    float side = mod(floor(id / 6.0), 2.0) * 2.0 - 1.0;
    vec3 two = loop_(s, size * 0.62, turn, 0.25, side * 0.46);
    float run = fract(s * 2.0 - time * 0.22 + luck.x);
    vTint.rgb = mix(vec3(0.95, 0.42, 0.28), vec3(0.45, 0.85, 0.76), smoothstep(0.2, 0.8, s));
    vTint.a = (0.16 + 0.75 * pow(run, 5.0)) * (1.0 - ring * 0.10) * smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.95, s);
    return mix(one, two, open);
  }`,
});
export const Bars = together(Bar, Lines);
