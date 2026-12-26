import type { Controls } from './types';

/** In seconds. The way back is shorter: the visitor has seen it. */
const OPENS = 6;
const CLOSES = 2.4;

/** How far the wide view is there after one more step of so many seconds. */
export const widen = ({ wide, widens }: Pick<Controls, 'wide' | 'widens'>, step: number): number =>
  widens ? Math.min(1, wide + step / OPENS) : Math.max(0, wide - step / CLOSES);

/** Whether a wide view goes upwards on a picture of this size, and not to the right. */
export const isUpright = ({ width, height }: { width: number; height: number }) => height > width;
