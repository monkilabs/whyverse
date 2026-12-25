import { useMemo } from 'react';
import { DoubleSide, PlaneGeometry } from 'three';
import { SOLID } from '../glsl';
import { useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';
import { Turning } from './common';

export interface SheetLook {
  /** Half its width. */
  size: number;
  /** `float rise(vec2 p)`: how high the sheet is at p, which runs from -1 to 1. Reads `time`, `dial` and `poked`. */
  rise: string;
  /** The colour of valleys, of flat places and of hills. */
  colours: [string, string, string];
  /** What counts as a hill, in the sheet's own units. */
  high?: number;
  /** Lines of the net across the sheet. 0 for a plain one, such as water. */
  lines?: number;
  spin?: number;
  tilt?: Vec3;
  at?: Vec3;
  round?: boolean;
  /** How much the hills shine by themselves. */
  glow?: number;
  /** See-through where it is flat, like the film of a soap bubble. */
  sheer?: boolean;
}

/** A skin stretched out flat, which a small program bends. Space around masses, and all kinds of waves. */
export function sheet({ size, rise, colours, high = 0.12, lines = 36, spin = 0, tilt = [0, 0, 0], at = [0, 0, 0], round = true, glow = 0, sheer = false }: SheetLook) {
  return function Sheet({ controls, current }: ThingProps) {
    const geometry = useMemo(() => new PlaneGeometry(2, 2, 260, 260).rotateX(-Math.PI / 2), []);
    const material = useShader(
      {
        vertexShader: /* glsl */ `
          uniform float time, dial, poked;
          varying vec2 vPlace; varying float vRise; varying vec3 vSlope, vSeen;
          ${rise}
          void main() {
            vPlace = position.xz;
            vRise = rise(vPlace);
            const float e = 0.006;
            vSlope = normalMatrix * normalize(vec3(rise(vPlace - vec2(e, 0.0)) - rise(vPlace + vec2(e, 0.0)), 2.0 * e, rise(vPlace - vec2(0.0, e)) - rise(vPlace + vec2(0.0, e))));
            vec4 seen = modelViewMatrix * vec4(position.x, vRise, position.z, 1.0);
            vSeen = seen.xyz;
            gl_Position = projectionMatrix * seen;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 low, flat_, top; uniform float high, lines;
          varying vec2 vPlace; varying float vRise; varying vec3 vSlope, vSeen;
          ${SOLID}
          void main() {
            vec3 eye = normalize(-vSeen), n = normalize(vSlope);
            if (dot(n, eye) < 0.0) n = -n;
            float h = clamp(vRise / high, -1.0, 1.0);
            vec3 colour = h < 0.0 ? mix(flat_, low, -h) : mix(flat_, top, h);
            // Like dark water: what we see of it depends on what it mirrors.
            vec3 light = lit(colour * 0.62, n, eye, 1.0);
            light += top * pow(1.0 - abs(dot(n, eye)), 3.0) * 0.35;
            // Thin lines, so that the eye can follow the bend.
            vec2 net = vPlace * lines * 0.5;
            vec2 near = abs(fract(net - 0.5) - 0.5) / max(fwidth(net), vec2(1e-6));
            float line = lines > 0.0 ? 1.0 - smoothstep(0.35, 1.25, min(near.x, near.y)) : 0.0;
            light += (top * 0.55 + 0.05) * line * (0.3 + 0.7 * abs(h));
            light += top * pow(max(h, 0.0), 2.0) * ${glow.toFixed(2)};
            float edge = ${round ? 'smoothstep(1.0, 0.7, length(vPlace))' : 'smoothstep(1.0, 0.92, max(abs(vPlace.x), abs(vPlace.y)))'};
            gl_FragColor = vec4(light, edge * ${sheer ? '(0.10 + 0.72 * smoothstep(0.05, 0.75, abs(h)))' : '0.96'});
            #include <colorspace_fragment>
          }`,
      },
      { time: 0, dial: 0.5, poked: 1e6, low: colours[0], flat_: colours[1], top: colours[2], high, lines },
      (uniforms) => {
        uniforms['time']!.value = controls.current.time;
        uniforms['dial']!.value = controls.current.dial;
        uniforms['poked']!.value = current ? controls.current.poked : 1e6;
      },
      { transparent: true, side: DoubleSide },
    );
    return (
      <group position={at} rotation={tilt}>
        <Turning controls={controls} current={current} spin={spin}>
          <mesh geometry={geometry} material={material} scale={size} frustumCulled={false} />
        </Turning>
      </group>
    );
  };
}
