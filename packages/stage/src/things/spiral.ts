import { bell, pick, type Speck } from './specks';

const TAU = Math.PI * 2;

/** One star of a spiral galaxy with a bar, 1 from the middle to the edge. */
export function spiralStar(random: () => number, i: number, arms: number, twist: number): Speck {
  const kind = random();
  if (kind < 0.2) {
    const [x, y, z] = [bell(random) * 0.1, bell(random) * 0.06, bell(random) * 0.1];
    return { at: [x, y, z], colour: pick(random, ['#ffd9a0', '#ffe6bf', '#ffc27a']), size: 0.012 + random() ** 5 * 0.03, strength: 0.42 };
  }
  if (kind < 0.3) return { at: [bell(random) * 0.17, bell(random) * 0.025, bell(random) * 0.045], colour: '#ffdcae', size: 0.014, strength: 0.4 };
  const out = 0.16 + random() ** 0.75 * 0.86;
  const around = (i % arms) * (TAU / arms) + Math.log(out / 0.16) * twist + bell(random) * (0.12 + 0.16 * out) * (kind > 0.8 ? 3 : 1);
  const pink = kind < 0.306;
  return {
    at: [Math.cos(around) * out, bell(random) * 0.013, Math.sin(around) * out],
    colour: pink ? '#ff6a6a' : pick(random, ['#9cc0ff', '#c4d8ff', '#ffffff', '#ffe9cf', '#86aaff']),
    size: pink ? 0.034 : 0.007 + random() ** 7 * 0.026,
    strength: pink ? 0.5 : 0.72,
  };
}
