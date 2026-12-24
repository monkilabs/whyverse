/** Slower than 40 frames a second is slow. */
const SLOW = 25;

/**
 * Watches how long each frame takes, and answers with the resolution to draw the next one in.
 * It goes down after a second of slow frames without a fast one between them: a single hiccup, while a map
 * loads, costs no sharpness. The slower the frames, the larger the step.
 */
export function createPace() {
  let count = 0;
  let time = 0;
  return (gap: number, resolution: number): number => {
    if (gap <= SLOW) {
      count = time = 0;
      return resolution;
    }
    count += 1;
    // A longer gap says that the page was hidden, not that a frame took so long.
    time += Math.min(gap, 1000);
    if (count < 3 || time < 1000) return resolution;
    const each = time / count;
    count = time = 0;
    // Blurred is better than standing still, but only then.
    const least = each > 100 ? 0.35 : 0.6;
    return Math.min(resolution, Math.max(least, resolution * Math.min(0.75, Math.max(0.5, Math.sqrt(SLOW / each)))));
  };
}
