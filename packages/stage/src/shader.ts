import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, Color, DoubleSide, ShaderMaterial, type IUniform, type ShaderMaterialParameters } from 'three';

type Values = Record<string, unknown>;

/** A long pause between frames, after a hidden tab, must not make everything jump. */
export const LONGEST_STEP = 0.1;

const uniformsOf = (values: Values): Record<string, IUniform> =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, { value: typeof value === 'string' ? new Color(value) : value }]));

/**
 * A material made of two small programs. `values` become its uniforms (a text is a colour),
 * and `each` changes them in every frame.
 */
export function useShader(
  source: Pick<ShaderMaterialParameters, 'vertexShader' | 'fragmentShader'>,
  values: Values,
  each?: (uniforms: Record<string, IUniform>, delta: number) => void,
  options: ShaderMaterialParameters = {},
): ShaderMaterial {
  // Made once: a new set of values on every render would forget what `each` did.
  const material = useMemo(
    () => new ShaderMaterial({ ...source, ...options, uniforms: uniformsOf(values) }),
    [],
  );
  useFrame((_, delta) => each?.(material.uniforms, Math.min(delta, LONGEST_STEP)));
  return material;
}

/** For light: adds to what is behind it, and hides nothing. */
export const LIGHT: ShaderMaterialParameters = { transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide };

export const usePixelRatio = () => useThree((state) => state.viewport.dpr);

/** The same row of numbers on every visit (mulberry32: neighbours don't resemble each other). */
export function randomFrom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
