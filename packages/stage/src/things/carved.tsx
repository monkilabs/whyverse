import { BackSide } from 'three';
import { NOISE, SOLID } from '../glsl';
import { useGrain3 } from '../grain';
import { useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';
import { Turning } from './common';

export interface CarvedLook {
  /**
   * `float shape(vec3 p)`: how far p is from the surface, less than 0 inside. All of it has to fit into a ball of radius 1.
   * Reads `time`, `dial`, `poked` and `pokes`. `melt(a, b, k)` joins two shapes smoothly, `soft(p)` gives four random fields.
   */
  shape: string;
  /** `vec3 skin(vec3 p, vec3 n)`: the colour at p. */
  skin: string;
  shine?: number;
  /** `float shown()`: from 0 to 1, how much of it is there. */
  shown?: string;
  radius?: number;
  steps?: number;
  spin?: number;
  tilt?: Vec3;
  at?: Vec3;
}

/** Shapes that no model file holds: a formula says where the surface is, and every line of sight feels its way there. */
export function carved({ shape, skin, shine = 0.8, shown = 'float shown() { return 1.0; }', radius = 1, steps = 72, spin = 0, tilt = [0, 0, 0], at = [0, 0, 0] }: CarvedLook) {
  return function Carved({ controls, current }: ThingProps) {
    const grain = useGrain3();
    const material = useShader(
      {
        vertexShader: /* glsl */ `
          varying vec3 vPlace, vEye; varying mat3 vTurn; varying mat4 vSeen;
          void main() {
            vPlace = position; vSeen = projectionMatrix * modelViewMatrix;
            vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
            vTurn = mat3(normalize(modelViewMatrix[0].xyz), normalize(modelViewMatrix[1].xyz), normalize(modelViewMatrix[2].xyz));
            gl_Position = vSeen * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform highp sampler3D grain; uniform float time, dial, poked, pokes, shine;
          varying vec3 vPlace, vEye; varying mat3 vTurn; varying mat4 vSeen;
          ${NOISE}
          ${SOLID}
          vec4 soft(vec3 p) { return texture(grain, p); }
          float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
          ${shape}
          ${skin}
          ${shown}
          void main() {
            float there = shown();
            if (there < 0.004) discard;
            vec3 way = normalize(vPlace - vEye);
            float mid = dot(-vEye, way), h2 = dot(vEye, vEye) - mid * mid;
            if (h2 > 0.999) discard;
            float reach = sqrt(1.0 - h2), t = max(mid - reach, 0.0), end = mid + reach;
            float d = 1.0;
            for (int i = 0; i < ${steps}; i++) {
              d = shape(vEye + way * t);
              if (d < 0.0012 || t > end) break;
              t += d * 0.85;
            }
            if (d > 0.012 || t > end) discard;
            vec3 p = vEye + way * t;
            const vec2 e = vec2(0.0035, -0.0035);
            vec3 n = normalize(e.xyy * shape(p + e.xyy) + e.yyx * shape(p + e.yyx) + e.yxy * shape(p + e.yxy) + e.xxx * shape(p + e.xxx));
            // Creases get less light.
            float shade = clamp(0.35 + 0.65 * (shape(p + n * 0.05) / 0.05 * 0.45 + shape(p + n * 0.16) / 0.16 * 0.55), 0.0, 1.0);
            vec3 colour = lit(skin(p, n), normalize(vTurn * n), normalize(vTurn * -way), shine) * shade;
            vec4 front = vSeen * vec4(p, 1.0);
            gl_FragDepth = front.z / front.w * 0.5 + 0.5;
            gl_FragColor = vec4(colour, there);
            #include <colorspace_fragment>
          }`,
      },
      { grain, time: 0, dial: 0.5, poked: 1e6, pokes: 0, shine },
      (uniforms) => {
        const now = controls.current;
        uniforms['time']!.value = now.time;
        uniforms['dial']!.value = now.dial;
        uniforms['pokes']!.value = now.pokes;
        uniforms['poked']!.value = current ? now.poked : 1e6;
      },
      { side: BackSide, transparent: true },
    );
    return (
      <group position={at} rotation={tilt}>
        <Turning controls={controls} current={current} spin={spin}>
          <mesh material={material} scale={radius} frustumCulled={false}>
            <sphereGeometry args={[1, 32, 20]} />
          </mesh>
        </Turning>
      </group>
    );
  };
}
