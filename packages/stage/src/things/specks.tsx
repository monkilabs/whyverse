import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, NormalBlending, PerspectiveCamera, type ShaderMaterial, type ShaderMaterialParameters } from 'three';
import { LIGHT, randomFrom, useShader } from '../shader';
import { NOISE, SOLID } from '../glsl';
import type { ThingProps, Vec3 } from '../types';
import { Turning } from './common';

export interface Speck {
  at: Vec3;
  colour: string;
  /** Its width in the world. */
  size: number;
  strength?: number;
}

export interface SpecksLook {
  count: number;
  make(random: () => number, index: number): Speck;
  /**
   * A small program that moves each speck: `vec3 move(vec3 p)`.
   * It can read `time`, `dial`, `poked`, `wide` and `seed` (0 to 1, its own), and change `grow`, `vTint` and `vShade`
   * (how much of the light reaches it: less, deep inside a heap).
   */
  move?: string;
  /** Balls with a light and a dark side, instead of points of light. */
  solid?: boolean;
  /** Solid balls only: how much they shine, from chalk (0) to polished stone (1). */
  shine?: number;
  /** Solid balls only: `vec3 skin(vec3 n, float seed, vec3 colour)` paints a ball's surface. `n` is the place on it. `noise` and `fbm` are there. */
  skin?: string;
  /** Points of light only: `vec4 paint(vec2 p, float seed, vec3 colour)` draws a small picture instead of a round glow. p runs from -1 to 1. */
  paint?: string;
  spin?: number;
  tilt?: Vec3;
  at?: Vec3;
  seed?: number;
  noise?: boolean;
}

const STILL = 'vec3 move(vec3 p) { return p; }';

/** Many small lights or balls, moved by the graphics chip. Galaxies, clouds, explosions and crowds are made of it. */
export function specks({ count, make, move = STILL, solid = false, shine = 0.6, skin, paint, spin = 0, tilt = [0, 0, 0], at = [0, 0, 0], seed = 7, noise = false }: SpecksLook) {
  return function Specks({ controls, current }: ThingProps) {
    const geometry = useMemo(() => {
      const random = randomFrom(seed);
      const place = new Float32Array(count * 3);
      const tint = new Float32Array(count * 4);
      const own = new Float32Array(count * 2);
      const colour = new Color();
      for (let i = 0; i < count; i++) {
        const speck = make(random, i);
        place.set(speck.at, i * 3);
        colour.set(speck.colour);
        tint.set([colour.r, colour.g, colour.b, speck.strength ?? 1], i * 4);
        own.set([speck.size, random()], i * 2);
      }
      return new BufferGeometry()
        .setAttribute('position', new BufferAttribute(place, 3))
        .setAttribute('tint', new BufferAttribute(tint, 4))
        .setAttribute('own', new BufferAttribute(own, 2));
    }, []);
    const height = useThree((state) => state.size.height * state.viewport.dpr);
    const camera = useThree((state) => state.camera);
    const options: ShaderMaterialParameters = solid ? { transparent: true, depthWrite: true, blending: NormalBlending } : LIGHT;
    const material = useShader(
      {
        vertexShader: /* glsl */ `
          attribute vec4 tint; attribute vec2 own;
          uniform float time, dial, poked, wide, pixels;
          varying vec4 vTint; varying float vShade, vSeed, vSize, vDeep;
          float grow, seed;
          ${noise ? NOISE : ''}
          ${move}
          void main() {
            vTint = tint; grow = 1.0; seed = own.y; vShade = 1.0; vSeed = seed;
            vec4 seen = modelViewMatrix * vec4(move(position), 1.0);
            gl_Position = projectionMatrix * seen;
            float size = own.x * grow * pixels / max(-seen.z, 0.001);
            vSize = own.x * grow * 0.5; vDeep = seen.z;
            // Smaller than a pixel can't be drawn. It gets dimmer instead.
            vTint.a *= min(1.0, size * size / 2.6);
            gl_PointSize = clamp(size, 1.6, 1000.0);
          }`,
        fragmentShader: solid
          ? /* glsl */ `
          uniform float shine, time; uniform mat4 projectionMatrix;
          varying vec4 vTint; varying float vShade, vSeed, vSize, vDeep;
          ${SOLID}
          ${skin ? NOISE + skin : ''}
          void main() {
            vec2 p = gl_PointCoord * 2.0 - 1.0;
            float d = dot(p, p);
            if (d > 1.0 || vTint.a < 0.02) discard;
            vec3 n = vec3(p.x, -p.y, sqrt(1.0 - d));
            vec3 colour = vTint.rgb;
            ${skin ? 'colour = skin(n, vSeed, colour);' : ''}
            // Its own round front, not a flat disc: balls that touch meet in a proper seam.
            vec4 front = projectionMatrix * vec4(0.0, 0.0, vDeep + n.z * vSize, 1.0);
            gl_FragDepth = front.z / front.w * 0.5 + 0.5;
            vec3 light = lit(colour, n, vec3(0.0, 0.0, 1.0), shine) * vShade;
            gl_FragColor = vec4(light, vTint.a * smoothstep(1.0, 0.9, d));
            #include <colorspace_fragment>
          }`
          : /* glsl */ `
          varying vec4 vTint; varying float vSeed;
          uniform float time;
          ${paint ? NOISE + paint : ''}
          void main() {
            ${paint ? 'vec4 drawn = paint(gl_PointCoord * 2.0 - 1.0, vSeed, vTint.rgb); gl_FragColor = vec4(drawn.rgb, drawn.a * vTint.a);\n            #include <colorspace_fragment>\n            return;' : ''}
            float glow = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
            gl_FragColor = vec4(vTint.rgb, vTint.a * glow * glow);
            #include <colorspace_fragment>
          }`,
      },
      { time: 0, dial: 0.5, poked: 1e6, wide: 0, pixels: height, shine },
      undefined,
      options,
    );
    const uniforms = useRef<ShaderMaterial['uniforms']>(material.uniforms);
    useFrame(() => {
      const now = controls.current;
      uniforms.current['time']!.value = now.time;
      uniforms.current['dial']!.value = now.dial;
      uniforms.current['poked']!.value = current ? now.poked : 1e6;
      uniforms.current['wide']!.value = now.wide;
      uniforms.current['pixels']!.value = camera instanceof PerspectiveCamera ? (height / 2) * camera.projectionMatrix.elements[5]! : height;
    });
    return (
      <group position={at} rotation={tilt}>
        <Turning controls={controls} current={current} spin={spin}>
          <points geometry={geometry} material={material} frustumCulled={false} renderOrder={solid ? 0 : 1} />
        </Turning>
      </group>
    );
  };
}

/** A random place in a ball of radius 1, denser towards the middle for a power above 1/3. */
export function inBall(random: () => number, power = 1 / 3): Vec3 {
  const up = random() * 2 - 1;
  const around = random() * Math.PI * 2;
  const out = random() ** power;
  const flat = Math.sqrt(1 - up * up) * out;
  return [Math.cos(around) * flat, up * out, Math.sin(around) * flat];
}

/** Bell-shaped, around 0. */
export const bell = (random: () => number) => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(random() * Math.PI * 2);

export const pick = <T,>(random: () => number, from: readonly [T, ...T[]]): T => from[Math.floor(random() * from.length)] ?? from[0];
