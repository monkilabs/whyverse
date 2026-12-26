// The stars. What they look like is for the eye, and the browser tests see that they move. Here: which of them flicker, and when nothing moves.
import { flickerOf, skyAt } from '../src/sky';
import { START } from '../src/types';

/** Numbers that are spread evenly, the same in every run. */
const evenly = () => {
  let at = 0;
  return () => (at = (at + 0.6180339887) % 1);
};

test('STAGE-11 about every third star flickers, each at its own pace', () => {
  const random = evenly();
  const stars = Array.from({ length: 3000 }, () => flickerOf(random));
  const paces = stars.map(([pace]) => pace).filter((pace) => pace > 0);
  expect(paces.length / stars.length).toBeGreaterThan(0.28);
  expect(paces.length / stars.length).toBeLessThan(0.42);
  expect(new Set(paces.map((pace) => pace.toFixed(3))).size).toBeGreaterThan(300);
  // Slow enough to be calm: nothing flashes three times in a second or more.
  expect(Math.max(...paces) / (2 * Math.PI)).toBeLessThan(1);
});

test('STAGE-11 the sky turns slowly, and stands still in the moment that a scene without motion and the still picture show', () => {
  expect(skyAt(START)).toEqual({ seconds: 0, turned: 0 });
  const [one, two] = [skyAt(START + 60), skyAt(START + 120)];
  expect(two.turned).toBeCloseTo(2 * one.turned, 9);
  // Less than the width of a hand at arm's length in a minute.
  expect((one.turned * 180) / Math.PI).toBeGreaterThan(1);
  expect((one.turned * 180) / Math.PI).toBeLessThan(10);
});
