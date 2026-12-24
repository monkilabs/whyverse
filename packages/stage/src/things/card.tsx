import { useMemo } from 'react';
import type { ShaderMaterialParameters } from 'three';
import { CARD_VERTEX, NOISE } from '../glsl';
import { LIGHT, useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';

export interface CardLook {
  size: number;
  /**
   * `vec4 paint(vec2 p)`: the colour at p, which runs from -1 to 1. Reads `time`, `dial`, `poked` and `turn`
   * (what the visitor's hand turned, in radians) and `pokes` (how many presses there were). `noise` and `fbm` are there too.
   */
  paint: string;
  at?: Vec3;
  /** Covers what is behind it, instead of adding light. */
  solid?: boolean;
  /** Drawn last, over everything that shares its place. */
  front?: boolean;
  /** Lies in its group and turns with it, like a label on a box, instead of facing us. */
  flat?: boolean;
}

const FLAT_VERTEX = /* glsl */ `
  varying vec2 vAt; varying vec3 vPoint, vCentre;
  void main() {
    vAt = position.xy;
    vCentre = modelMatrix[3].xyz;
    vPoint = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPoint, 1.0);
  }`;
const FACING_VERTEX = CARD_VERTEX.replace('varying vec2 vAt;', 'varying vec2 vAt; varying vec3 vPoint, vCentre;').replace(
  'gl_Position =',
  'vCentre = centre; vPoint = centre + (right * position.x + up * position.y) * size; gl_Position =',
);

/** A flat picture, painted by a small program. It always faces us, unless it is `flat`. */
export function card({ size, paint, at = [0, 0, 0], solid = false, front = false, flat = false }: CardLook) {
  // A card that does not look at `turn` leaves the visitor's hand to the things around it.
  const turns = /\bturn\b/.test(paint);
  return function Card({ controls, current }: ThingProps) {
    const options = useMemo<ShaderMaterialParameters>(() => ({ ...(solid ? { transparent: true, depthWrite: false } : LIGHT), depthTest: !front }), []);
    const material = useShader(
      {
        vertexShader: flat ? FLAT_VERTEX : FACING_VERTEX,
        fragmentShader: /* glsl */ `
          uniform float time, dial, poked, turn, size, pokes;
          varying vec2 vAt; varying vec3 vPoint, vCentre;
          ${NOISE}
          ${paint}
          void main() {
            gl_FragColor = paint(vAt);
            #include <colorspace_fragment>
          }`,
      },
      { time: 0, dial: 0.5, poked: 1e6, turn: 0, size, pokes: 0 },
      (uniforms) => {
        const now = controls.current;
        uniforms['time']!.value = now.time;
        uniforms['dial']!.value = now.dial;
        uniforms['pokes']!.value = now.pokes;
        uniforms['poked']!.value = current ? now.poked : 1e6;
        if (turns && current && now.turned !== 0) {
          uniforms['turn']!.value = (uniforms['turn']!.value as number) + now.turned;
          now.turned = 0;
        }
      },
      options,
    );
    return (
      <mesh position={at} material={material} scale={size} frustumCulled={false} renderOrder={front ? 3 : 1}>
        <planeGeometry args={[2, 2]} />
      </mesh>
    );
  };
}
