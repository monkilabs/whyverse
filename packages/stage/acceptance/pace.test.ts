import { createPace } from '../src/pace';

/** The resolution after this many frames of this length, in milliseconds. */
function after(frames: readonly [count: number, gap: number][], start = 2) {
  const pace = createPace();
  let resolution = start;
  for (const [count, gap] of frames) for (let i = 0; i < count; i++) resolution = pace(gap, resolution);
  return resolution;
}

test('STAGE-5 a device that keeps up stays sharp', () => {
  expect(after([[600, 16.7]])).toBe(2);
  expect(after([[600, 8.3]])).toBe(2);
});

test('STAGE-5 a hiccup costs nothing, and neither does a page that was hidden', () => {
  expect(after([[60, 16.7], [2, 700], [60, 16.7], [2, 700], [60, 16.7]])).toBe(2);
  expect(after([[60, 16.7], [1, 90_000], [60, 16.7]])).toBe(2);
});

test('STAGE-5 a second of slow frames lowers the resolution by a quarter, and no further than to 0.6', () => {
  expect(after([[29, 34]])).toBe(2);
  expect(after([[30, 34]])).toBe(1.5);
  expect(after([[3000, 34]])).toBe(0.6);
});

test('STAGE-5 a device that draws only a few frames a second gets there in a few frames, and further down', () => {
  expect(after([[3, 800]])).toBe(1);
  expect(after([[12, 800]])).toBe(0.35);
});

test('STAGE-5 the resolution never goes up', () => {
  expect(after([[3000, 34]], 0.35)).toBe(0.35);
});
