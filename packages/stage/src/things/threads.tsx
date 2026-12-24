import { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, PerspectiveCamera } from 'three';
import { NOISE } from '../glsl';
import { LIGHT, randomFrom, useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';
import { Turning } from './common';

export interface ThreadsLook {
  count: number;
  /** Bends per thread. */
  points?: number;
  /** In the world. A thread never gets thinner than a pixel, only fainter. */
  width: number;
  /**
   * `vec3 path(float s, float id)`: where the thread number `id` is at `s`, from 0 at its start to 1 at its end.
   * Reads `time`, `dial`, `poked` and `luck` (four random numbers of its own), and may change `vTint` and `wide`.
   */
  path: string;
  colour?: string | ((random: () => number, id: number) => string);
  /** Brighter than 1 glows. */
  strength?: number;
  /** Helpers for the program. */
  helpers?: string;
  spin?: number;
  tilt?: Vec3;
  at?: Vec3;
  seed?: number;
  /** Hides behind solid things only where it should. Off for light that shines through. */
  through?: boolean;
}

/** Many fine lines of light: tracks, field lines, orbits, waves. The graphics chip bends them. */
export function threads({ count, points = 64, width, path, colour = '#ffffff', strength = 1, helpers = '', spin = 0, tilt = [0, 0, 0], at = [0, 0, 0], seed = 3, through = false }: ThreadsLook) {
  return function Threads({ controls, current }: ThingProps) {
    const geometry = useMemo(() => {
      const random = randomFrom(seed);
      const each = points + 1;
      const place = new Float32Array(count * each * 2 * 3);
      const lucks = new Float32Array(count * each * 2 * 4);
      const tint = new Float32Array(count * each * 2 * 3);
      const index = new Uint32Array(count * points * 6);
      const own = new Color();
      let [v, t] = [0, 0];
      for (let id = 0; id < count; id++) {
        const luck = [random(), random(), random(), random()];
        own.set(typeof colour === 'string' ? colour : colour(random, id));
        for (let i = 0; i < each; i++)
          for (const side of [-1, 1]) {
            if (side < 0 && i < points) index.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], (t++) * 6);
            place.set([i / points, side, id], v * 3);
            lucks.set(luck, v * 4);
            tint.set([own.r, own.g, own.b], v * 3);
            v++;
          }
      }
      return new BufferGeometry()
        .setAttribute('position', new BufferAttribute(place, 3))
        .setAttribute('lucks', new BufferAttribute(lucks, 4))
        .setAttribute('tint', new BufferAttribute(tint, 3))
        .setIndex(new BufferAttribute(index, 1));
    }, []);
    const height = useThree((state) => state.size.height * state.viewport.dpr);
    const camera = useThree((state) => state.camera);
    const material = useShader(
      {
        vertexShader: /* glsl */ `
          attribute vec4 lucks; attribute vec3 tint;
          uniform float time, dial, poked, pixels, thin;
          varying vec4 vTint; varying vec2 vAt;
          vec4 luck; float wide;
          ${NOISE}
          ${helpers}
          ${path}
          void main() {
            luck = lucks; wide = 1.0; vTint = vec4(tint, 1.0);
            vec3 a = path(position.x, position.z);
            vec4 keep = vTint; float mine = wide;
            float e = position.x < 0.5 ? 0.004 : -0.004;
            vec3 b = path(position.x + e, position.z);
            vTint = keep;
            vec4 seen = modelViewMatrix * vec4(a, 1.0), next = modelViewMatrix * vec4(b, 1.0);
            vec2 way = (next.xy / next.z - seen.xy / seen.z) * sign(e);
            way = length(way) > 1e-7 ? normalize(way) : vec2(1.0, 0.0);
            float size = thin * mine, least = 1.5 * max(-seen.z, 0.001) / pixels;
            vTint.a *= min(1.0, size / least);
            seen.xy += vec2(-way.y, way.x) * position.y * max(size, least) * 0.5;
            vAt = vec2(position.x, position.y);
            gl_Position = projectionMatrix * seen;
          }`,
        fragmentShader: /* glsl */ `
          uniform float strength;
          varying vec4 vTint; varying vec2 vAt;
          void main() {
            float d = abs(vAt.y);
            gl_FragColor = vec4(vTint.rgb * strength, vTint.a * (1.0 - smoothstep(0.35, 1.0, d)));
            #include <colorspace_fragment>
          }`,
      },
      { time: 0, dial: 0.5, poked: 1e6, pixels: height, thin: width, strength },
      (uniforms) => {
        const now = controls.current;
        uniforms['time']!.value = now.time;
        uniforms['dial']!.value = now.dial;
        uniforms['poked']!.value = current ? now.poked : 1e6;
        uniforms['pixels']!.value = camera instanceof PerspectiveCamera ? (height / 2) * camera.projectionMatrix.elements[5]! : height;
      },
      through ? { ...LIGHT, depthTest: false } : LIGHT,
    );
    return (
      <group position={at} rotation={tilt}>
        <Turning controls={controls} current={current} spin={spin}>
          <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />
        </Turning>
      </group>
    );
  };
}
