import { useMemo } from 'react';
import { Data3DTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from 'three';
import { randomFrom } from './shader';

const SIDE = 256;
const DEPTH = 64;

/** Fills in what lies between the knots along one side of a net, round and round, so that the end meets the start. */
function between(knots: Float32Array, net: number, side: number, inner: number): Float32Array {
  const outer = knots.length / (net * inner);
  const full = new Float32Array(outer * side * inner);
  for (let i = 0; i < side; i++) {
    const at = (i / side) * net;
    const [low, high] = [Math.floor(at), (Math.floor(at) + 1) % net];
    const share = (at - low) ** 2 * (3 - 2 * (at - low));
    for (let o = 0; o < outer; o++) {
      const [from, to, out] = [(o * net + low) * inner, (o * net + high) * inner, (o * side + i) * inner];
      for (let k = 0; k < inner; k++) full[out + k] = knots[from + k]! + (knots[to + k]! - knots[from + k]!) * share;
    }
  }
  return full;
}

/** A soft random field: nets of random numbers, each twice as fine as the one before and `weaker` times as strong. */
function field(random: () => number, sides: 2 | 3, side: number, nets: readonly number[], weaker: number): Float32Array {
  const sum = new Float32Array(side ** sides);
  nets.forEach((net, step) => {
    let layer: Float32Array = Float32Array.from({ length: net ** sides }, random);
    for (let done = 0; done < sides; done++) layer = between(layer, net, side, side ** done);
    const strength = weaker ** step;
    for (let i = 0; i < sum.length; i++) sum[i]! += strength * layer[i]!;
  });
  return sum;
}

/** Four fields as the four channels of a picture, each from dark to light. */
function channels(fields: readonly Float32Array[]): Uint8Array<ArrayBuffer> {
  const data = new Uint8Array((fields[0]?.length ?? 0) * fields.length);
  fields.forEach((values, channel) => {
    let [low, high] = [Infinity, -Infinity];
    for (const value of values) {
      if (value < low) low = value;
      if (value > high) high = value;
    }
    for (let i = 0; i < values.length; i++) data[i * fields.length + channel] = ((values[i]! - low) / (high - low)) * 255;
  });
  return data;
}

function repeating(data: Uint8Array<ArrayBuffer>): DataTexture {
  const picture = new DataTexture(data, SIDE, SIDE, RGBAFormat);
  picture.wrapS = picture.wrapT = RepeatWrapping;
  picture.magFilter = LinearFilter;
  picture.minFilter = LinearMipmapLinearFilter;
  picture.generateMipmaps = true;
  picture.anisotropy = 4;
  picture.needsUpdate = true;
  return picture;
}

let made: DataTexture | undefined;
let made3: Data3DTexture | undefined;
let rough: DataTexture | undefined;

function paint(): DataTexture {
  const random = randomFrom(41);
  const nets = [4, 8, 16, 32, 64, 128];
  // The last channel has only the fine ones.
  return repeating(channels([nets, nets, nets, nets.slice(3)].map((own) => field(random, 2, SIDE, own, 0.55))));
}

/** Four soft random fields in one picture that repeats without a seam. Made once, when the first thing needs it. */
export const grainPicture = () => (made ??= paint());
export const useGrain = () => useMemo(grainPicture, []);

function carve(): Data3DTexture {
  const random = randomFrom(97);
  const cube = new Data3DTexture(channels(Array.from({ length: 4 }, () => field(random, 3, DEPTH, [4, 8, 16, 32], 0.5))), DEPTH, DEPTH, DEPTH);
  cube.format = RGBAFormat;
  cube.wrapS = cube.wrapT = cube.wrapR = RepeatWrapping;
  cube.magFilter = cube.minFilter = LinearFilter;
  cube.unpackAlignment = 1;
  cube.needsUpdate = true;
  return cube;
}

/** The same for a cube of space, for gas and clouds. */
export const useGrain3 = () => useMemo(() => (made3 ??= carve()), []);

function brush(): DataTexture {
  const random = randomFrom(5);
  const line = Float32Array.from({ length: SIDE }, random);
  const data = new Uint8Array(SIDE * SIDE * 4);
  // Mostly brushed in one direction, with single grains.
  for (let i = 0; i < SIDE * SIDE; i++) data.fill(205 + 34 * line[Math.floor(i / SIDE)]! + 16 * random(), i * 4, i * 4 + 4);
  return repeating(data);
}

/** Fine marks for metal and paint: it hardly changes from place to place, so that a surface looks used, not stained. */
export const useRough = () => useMemo(() => (rough ??= brush()), []);
