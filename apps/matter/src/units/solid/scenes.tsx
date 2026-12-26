import type { Backdrop, Scenes, Vec3 } from '@stage';
import { card, person, specks, star, threads, together } from '@stage/things';
import { Seats } from './scene/Seats';

export const backdrop: Backdrop = 'motes';

/** A person, and what is left when the emptiness is gone. */
const YOU = person({ move: `vec3 move(vec3 p) {
  float s = mix(1.0, 0.004, smoothstep(0.0, 1.0, pow(dial, 0.6)));
  vTint.a *= mix(1.0, 0.05, smoothstep(0.55, 0.98, dial)); grow = mix(1.0, 0.5, dial);
  return p * s + vec3(0.0, -0.0, 0.0);
}` });
const GRAIN = card({
  size: 0.5, front: true,
  paint: 'vec4 paint(vec2 p) { float r = length(p), on = smoothstep(0.5, 1.0, dial); return vec4(vec3(1.0, 0.95, 0.84) * (exp(-r * r * 4200.0) * 5.0 + exp(-r * 26.0) * 0.5 + exp(-r * 6.0) * 0.10) * on * smoothstep(1.0, 0.7, r), 1.0); }',
});
/** How large the person was. */
const TRACE = person({ count: 2200, move: 'vec3 move(vec3 p) { vTint.a *= 0.30 * smoothstep(0.05, 0.5, dial); return p; }' });

/** Two surfaces, atom by atom: the table below, the hand above. */
const GAP = 0.155;
const layer = (rows: number, up: number): Vec3[] =>
  Array.from({ length: rows }, (_, level) => Array.from({ length: 15 }, (_, j) => Array.from({ length: 15 }, (_, i): Vec3 =>
    [(i - 7 + (j % 2) / 2 + (level % 2) * 0.5) * GAP, up * (0.03 + level * GAP * 0.816), (j - 7) * GAP * 0.866 + (level % 2) * GAP * 0.289])).flat()).flat().filter(([x, , z]) => Math.hypot(x, z) < 0.98);
const surface = (up: number, colour: string) => {
  const at = layer(4, up);
  return specks({
    count: at.length, solid: true, shine: 0.75, noise: true,
    make: (_, i) => ({ at: at[i] ?? [0, 0, 0], colour, size: 0.15 }),
    move: `vec3 move(vec3 p) {
      float r = length(p.xz), near_ = exp(-abs(p.y) * 9.0);
      vShade = mix(0.45, 1.0, near_) * mix(0.6, 1.0, smoothstep(1.0, 0.4, r)); vTint.a = smoothstep(1.0, 0.9, r + 0.08 * noise(p * 6.0));
      // The hand comes closer and closer, and the atoms give way a little. It never arrives.
      float gap = 0.115 + 0.30 * exp(-dial * 2.6), dent = ${up > 0 ? '0.0' : '-0.05'} * dial * exp(-r * r * 3.0);
      p.y += ${up.toFixed(1)} * gap * 0.5 + dent;
      return p + 0.004 * vec3(sin(time * 7.0 + seed * 60.0), sin(time * 8.0 + seed * 90.0), cos(time * 6.0 + seed * 70.0));
    }`,
  });
};
/** What pushes: fine lines between the two, brighter the closer they are. */
const PUSH = threads({
  count: 420, points: 16, width: 0.004, strength: 1.1, colour: '#7cc4ff', through: true,
  path: `vec3 path(float s, float id) {
    float turn = luck.x * 6.2832, r = 0.93 * sqrt(luck.y), gap = 0.115 + 0.30 * exp(-dial * 2.6);
    float y = (s - 0.5) * (gap + 0.10);
    vTint.a = (0.10 + 0.95 * dial) * exp(-r * r * mix(0.6, 1.8, dial)) * smoothstep(0.0, 0.25, s) * smoothstep(1.0, 0.75, s) * (0.4 + 0.6 * sin(time * (3.0 + 4.0 * luck.z) + luck.w * 40.0) * 0.5 + 0.3);
    return vec3(cos(turn) * r, y, sin(turn) * r) + 0.012 * vec3(sin(s * 9.0 + luck.z * 30.0 + time * 4.0), 0.0, cos(s * 8.0 + luck.w * 30.0 + time * 4.0));
  }`,
});

/** A star that goes out, down to the size at which its electrons hold it. */
const DYING = star({
  radius: 0.62, colours: ['#7a1c02', '#ff9a24', '#fff0b0'], glow: ['#ffb866', '#fff1de'], reach: 2.7, spin: 0.3,
  byDial: (dial, { colours, glow, dark }) => {
    const late = Math.min(1, Math.max(0, (dial - 0.2) / 0.7));
    [['#7a1c02', '#7fb4e8'], ['#ff9a24', '#cfe6ff'], ['#fff0b0', '#ffffff']].forEach(([from, to], i) => colours[i]!.set(from!).lerp(dark.set(to!), late));
    glow[0].set('#ffb866').lerp(dark.set('#8fc4ff'), late); glow[1].set('#fff1de').lerp(dark.set('#dcecff'), late);
    return dial < 0.2 ? 1 + dial * 1.2 : 0.115 + 1.125 * (1 - late) ** 2.2;
  },
});
/** The gas that it loses. */
const SHELL = specks({
  count: 5000, noise: true,
  make: (random) => { const up = random() * 2 - 1, turn = random() * Math.PI * 2, flat = Math.sqrt(1 - up * up); return { at: [Math.cos(turn) * flat, up, Math.sin(turn) * flat], colour: random() < 0.6 ? '#ff8f5a' : '#5fd0c4', size: 0.012 + random() ** 4 * 0.03, strength: 0.5 }; },
  move: `vec3 move(vec3 p) {
    float t = smoothstep(0.35, 1.0, dial), n = noise(p * 3.0) * 0.6 + noise(p * 9.0) * 0.4;
    vTint.a *= smoothstep(0.0, 0.25, t) * (0.25 + 1.3 * smoothstep(0.35, 0.75, n));
    return p * (0.45 + t * 0.48 * (0.82 + 0.36 * n));
  }`,
});

const scenes: Scenes = {
  empty: { Thing: together(YOU, TRACE, GRAIN), radius: 1, room: 0.95, from: [0.25, 0.05, 1] },
  push: { Thing: together(surface(-1, '#c98a4a'), surface(1, '#2f98a0'), PUSH), radius: 1, room: 0.93, middle: [0, -0.11], from: [0.2, 0.16, 1] },
  seats: { Thing: Seats, radius: 1, room: 0.97, middle: [0, 0.07], from: [0.1, 0.72, 0.9] },
  star: { Thing: together(DYING, SHELL), radius: 1, room: 1.01 },
};

export default scenes;
