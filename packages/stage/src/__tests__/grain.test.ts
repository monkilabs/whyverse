// The random fields that all gas, rock and metal is made of. The graphics card only reads them, so they can be tested here.
import { renderHook } from '@testing-library/react';
import { grainPicture, useGrain, useGrain3, useRough } from '../grain';

const fields = () => {
  const flat = grainPicture();
  const cube = renderHook(() => useGrain3()).result.current;
  return [
    { name: 'picture', data: flat.image.data as Uint8Array, side: flat.image.width, size: flat.image.width ** 2, steps: [1, flat.image.width] },
    { name: 'cube', data: cube.image.data as Uint8Array, side: cube.image.width, size: cube.image.width ** 3, steps: [1, cube.image.width, cube.image.width ** 2] },
  ];
};

test('each field uses the whole range from dark to light, in all four channels', () => {
  for (const { data, size } of fields()) {
    expect(data).toHaveLength(size * 4);
    for (let channel = 0; channel < 4; channel++) {
      let [low, high, sum] = [255, 0, 0];
      for (let i = channel; i < data.length; i += 4) {
        const value = data[i] ?? 0;
        [low, high, sum] = [Math.min(low, value), Math.max(high, value), sum + value];
      }
      expect(low).toBe(0);
      expect(high).toBeGreaterThanOrEqual(254);
      expect(sum / size).toBeGreaterThan(80);
      expect(sum / size).toBeLessThan(175);
    }
  }
});

test('a field has no seam: its last row is as close to its first as any two neighbours are', () => {
  for (const { name, data, side, size, steps } of fields()) {
    for (const step of steps) {
      let [inside, seam] = [0, 0];
      for (let i = 0; i < size; i++) {
        const place = Math.floor(i / step) % side;
        const next = place === side - 1 ? i - step * (side - 1) : i + step;
        const jump = Math.abs((data[i * 4] ?? 0) - (data[next * 4] ?? 0));
        if (place === side - 1) seam = Math.max(seam, jump);
        else inside = Math.max(inside, jump);
      }
      expect([name, step, seam <= inside * 1.2]).toEqual([name, step, true]);
    }
  }
});

test('they are made once, and used by everything', () => {
  expect(renderHook(() => useGrain()).result.current).toBe(grainPicture());
  expect(renderHook(() => useGrain3()).result.current).toBe(renderHook(() => useGrain3()).result.current);
  expect(renderHook(() => useRough()).result.current).toBe(renderHook(() => useRough()).result.current);
});

test('metal looks used, not stained: its marks hardly differ', () => {
  const data = renderHook(() => useRough()).result.current.image.data as Uint8Array;
  for (const value of data) if (value < 200) throw new Error(`A mark of ${value} is a stain.`);
});
