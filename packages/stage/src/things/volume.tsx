import { BackSide, type Texture } from 'three';
import { NOISE } from '../glsl';
import { useGrain3 } from '../grain';
import { useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';
import { Turning } from './common';

export interface VolumeLook {
  /**
   * `vec4 look(vec3 p)`: what is at p, somewhere in a ball of radius 1. The first three numbers are its light,
   * the last one is how much it hides. Reads `time`, `dial`, `poked`, `pokes` and `eye` (where we look from).
   * `soft(p)` gives four soft random fields at once, `fine(p)` the same twice as fine, `noise` and `fbm` others.
   */
  look: string;
  radius?: number;
  /** How many times each line of sight stops to look. */
  steps?: number;
  /** A last touch on the whole ray: change `sum` or `left`. `way` is where it goes, `near_` how close it passes to the middle. */
  end?: string;
  spin?: number;
  tilt?: Vec3;
  at?: Vec3;
}

/** Glowing gas, dust, clouds of chance: something with depth but without a surface. Every line of sight is followed through it. */
export function volume({ look, radius = 1, steps = 44, end = '', spin = 0, tilt = [0, 0, 0], at = [0, 0, 0] }: VolumeLook) {
  return function Volume({ controls, current }: ThingProps) {
    const grain: Texture = useGrain3();
    const material = useShader(
      {
        vertexShader: /* glsl */ `
          varying vec3 vPlace, vEye;
          void main() {
            vPlace = position;
            vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform highp sampler3D grain; uniform float time, dial, poked, pokes;
          varying vec3 vPlace, vEye;
          vec3 eye;
          ${NOISE}
          vec4 soft(vec3 p) { return texture(grain, p); }
          /* The same field turned and finer, so that its repeats never line up. */
          vec4 fine(vec3 p) { return texture(grain, mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6) * p * 2.17 + 0.37); }
          ${look}
          void main() {
            vec3 way = normalize(vPlace - vEye);
            eye = vEye;
            float mid = dot(-vEye, way), h2 = dot(vEye, vEye) - mid * mid;
            if (h2 > 0.999) discard;
            float near_ = sqrt(max(h2, 0.0)), reach = sqrt(1.0 - h2);
            float from = max(mid - reach, 0.0), step_ = (mid + reach - from) / ${steps.toFixed(1)};
            // Every line starts a little elsewhere, or the steps would show as rings.
            from += step_ * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
            vec3 sum = vec3(0.0); float left = 1.0;
            for (int i = 0; i < ${steps}; i++) {
              vec4 here = look(vEye + way * (from + float(i) * step_));
              sum += left * here.rgb * step_;
              left *= exp(-here.a * step_);
              if (left < 0.01) break;
            }
            ${end}
            if (!(sum.r + sum.g + sum.b < 1000.0)) discard;
            gl_FragColor = vec4(sum, 1.0 - left);
            #include <colorspace_fragment>
          }`,
      },
      { grain, time: 0, dial: 0.5, poked: 1e6, pokes: 0 },
      (uniforms) => {
        const now = controls.current;
        uniforms['time']!.value = now.time;
        uniforms['dial']!.value = now.dial;
        uniforms['pokes']!.value = now.pokes;
        uniforms['poked']!.value = current ? now.poked : 1e6;
      },
      { side: BackSide, transparent: true, depthWrite: false, premultipliedAlpha: true },
    );
    return (
      <group position={at} rotation={tilt}>
        <Turning controls={controls} current={current} spin={spin}>
          <mesh material={material} scale={radius} frustumCulled={false} renderOrder={1}>
            <sphereGeometry args={[1, 48, 32]} />
          </mesh>
        </Turning>
      </group>
    );
  };
}
