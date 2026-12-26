import type { Backdrop, Scenes, Vec3 } from '@stage';
import { card, carved, specks, threads, together } from '@stage/things';

export const backdrop: Backdrop = 'motes';

/** A sheet of carbon: hexagons, with an atom at each corner and none in the middle. */
const A = 0.115;
function honeycomb(reach: number, square = false): { atoms: [number, number][]; links: [number, number, number, number][] } {
  const atoms: [number, number][] = [];
  const n = Math.ceil(reach / A) + 2;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const shift of [0, 1]) {
    const x = (i + j / 2) * A * 1.732, y = j * A * 1.5 + shift * A;
    if (square ? Math.max(Math.abs(x), Math.abs(y)) < reach : Math.hypot(x, y) < reach) atoms.push([x, y]);
  }
  const links = atoms.flatMap(([x1, y1], i) => atoms.slice(i + 1).filter(([x2, y2]) => Math.hypot(x1 - x2, y1 - y2) < A * 1.1).map(([x2, y2]): [number, number, number, number] => [x1, y1, x2, y2]));
  return { atoms, links };
}
const DOTS = 7;
interface NetLook { atoms: [number, number][]; links: [number, number, number, number][]; layers?: number; gap?: number; bend: string; tone?: string; size?: number }
/** Atoms and the sticks between them. `bend` is `vec3 bend(vec3 p, float layer)`: where a place of the flat sheet is now. */
function net({ atoms, links, layers = 1, gap = 0, bend, tone = '#8fb1b6', size = 0.05 }: NetLook) {
  const ball = specks({
    count: atoms.length * layers, solid: true, shine: 0.9,
    make: (_, i) => { const [x, z] = atoms[i % atoms.length]!, layer = Math.floor(i / atoms.length); return { at: [x + (layer % 2) * A * 0.5, layer - (layers - 1) / 2, z + (layer % 2) * A * 0.866] as Vec3, colour: tone, size }; },
    move: `${bend} vec3 move(vec3 p) { float layer = p.y; vec3 at = bend(vec3(p.x, p.y * ${gap.toFixed(4)}, p.z), layer); vShade *= 0.75 + 0.35 * smoothstep(-0.8, 0.8, p.z); return at; }`,
  });
  const stick = specks({
    count: links.length * layers * DOTS, solid: true, shine: 0.7,
    make: (_, i) => { const [x1, z1, x2, z2] = links[Math.floor(i / DOTS) % links.length]!, layer = Math.floor(i / DOTS / links.length), s = 0.18 + ((i % DOTS) / (DOTS - 1)) * 0.64; return { at: [x1 + (x2 - x1) * s + (layer % 2) * A * 0.5, layer - (layers - 1) / 2, z1 + (z2 - z1) * s + (layer % 2) * A * 0.866] as Vec3, colour: '#3f7580', size: size * 0.42 }; },
    move: `${bend} vec3 move(vec3 p) { float layer = p.y; vec3 at = bend(vec3(p.x, p.y * ${gap.toFixed(4)}, p.z), layer); vShade *= 0.75 + 0.35 * smoothstep(-0.8, 0.8, p.z); return at; }`,
  });
  return together(stick, ball);
}

/** Five sheets, and the tape takes the top one with it: it rolls off from one side. */
const STACK = honeycomb(0.78);
const PEEL = `
  float peel() { return poked < 7.0 ? smoothstep(0.0, 2.2, poked) * smoothstep(7.0, 6.0, poked) : 0.0; }
  vec3 roll(vec3 p, float up) {
    float edge = mix(0.95, -0.55, peel()), over = p.x - edge; if (over < 0.0) return p + vec3(0.0, up, 0.0);
    float r = 0.34, a = over / r; vec3 round_ = vec3(edge + sin(a) * (r - up), r - cos(a) * (r - up), p.z);
    vec3 flat_ = vec3(edge + sin(2.3) * (r - up) - (over - r * 2.3) * 0.67, r - cos(2.3) * (r - up) + (over - r * 2.3) * 0.75, p.z);
    return a < 2.3 ? round_ : flat_;
  }
`;
const PENCIL = net({
  ...STACK, layers: 5, gap: 0.15,
  bend: `${PEEL} vec3 bend(vec3 p, float layer) { bool top = layer > 1.5; vTint.rgb = mix(vTint.rgb, vec3(0.45, 0.88, 0.78), top ? 0.75 : 0.0); vShade = top ? 1.05 : 0.62 + 0.11 * (layer + 2.0); vec3 q = vec3(p.x, 0.0, p.z); if (top) return roll(q, 0.0) + vec3(0.0, p.y - 0.10, 0.0); return p + vec3(0.0, -0.10, 0.0); }`,
});
/** The tape: a clear strip on top of the first sheet. */
const TAPE = specks({
  count: 5200, solid: true, shine: 1,
  make: (_, i) => ({ at: [((i % 104) / 103) * 2.2 - 0.95, 0, (Math.floor(i / 104) / 49) * 0.62 - 0.31], colour: '#e9d8a6', size: 0.036, strength: 0.30 }),
  move: `${PEEL} vec3 move(vec3 p) { vShade = 0.9; vec3 q = roll(vec3(p.x, 0.0, p.z), 0.045); vTint.a *= smoothstep(0.0, 0.03, 0.31 - abs(p.z)) * (0.6 + 0.4 * peel()); return q + vec3(0.0, 0.205, 0.0); }`,
});

/** A hammock from corner to corner, and somebody in it. The dial says how heavy. */
const SAG = `
  float load() { return smoothstep(0.02, 1.0, dial); }
  float down(vec2 p) { float r = length(p * vec2(0.92, 1.15)); float w = load(); return -(0.16 + 0.05 * w) * (1.0 - smoothstep(0.0, 1.05, r)) * (0.25 + w) - 0.30 * w * exp(-r * r * 5.2) + 0.10 * pow(abs(p.x * p.y), 0.8) + 0.010 * sin(time * 1.1) * (1.0 - r); }
`;
const HAMMOCK = net({
  ...honeycomb(0.86, true), size: 0.044, tone: '#94c9c2',
  bend: `${SAG} vec3 bend(vec3 p, float layer) { vShade = 0.95; float pull = 1.0 - 0.10 * (1.0 - abs(p.x)) * abs(p.z) - 0.10 * (1.0 - abs(p.z)) * abs(p.x); return vec3(p.x * pull, down(p.xz) + 0.20, p.z * pull); }`,
});
const ROPES = threads({
  count: 12, points: 20, width: 0.011, strength: 0.9, colour: '#e9d8a6',
  path: `${SAG} vec3 path(float s, float id) { float q = floor(id / 3.0); vec2 side = vec2(q < 2.0 ? -1.0 : 1.0, mod(q, 2.0) * 2.0 - 1.0); float lane = mod(id, 3.0) - 1.0; vec3 from = vec3(side.x * (0.82 - max(lane, 0.0) * 0.14), 0.29, side.y * (0.82 + min(lane, 0.0) * 0.14)); return mix(from, vec3(side.x * 1.22, 0.74, side.y * 1.22), s); }`,
});
/** A cat, curled up asleep: a few soft balls melted into one. */
const CAT = carved({
  radius: 0.66, steps: 80, shine: 0.12, at: [0, 0.13, 0],
  shape: `
    float egg(vec3 p, vec3 r) { float k = length(p / r); return (k - 1.0) * min(min(r.x, r.y), r.z); }
    float stick(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, w = b - a; float h = clamp(dot(q, w) / dot(w, w), 0.0, 1.0); return length(q - w * h) - r; }
    float shape(vec3 p) {
      float w = smoothstep(0.10, 1.0, dial), s = mix(0.62, 1.0, w); p.y += 0.20 * w + 0.02; p /= s;
      float breath = 0.010 * sin(time * 1.5);
      float body = egg(p - vec3(-0.06, 0.06, 0.0), vec3(0.56, 0.32 + breath, 0.42));
      body = melt(body, egg(p - vec3(-0.36, 0.08, 0.02), vec3(0.32, 0.31, 0.36)), 0.16);
      vec3 h = p - vec3(0.42, 0.10, 0.27); float head = egg(h, vec3(0.215, 0.185, 0.20));
      head = melt(head, egg(h - vec3(0.05, -0.05, 0.14), vec3(0.10, 0.075, 0.09)), 0.07);
      for (float e = -1.0; e < 2.0; e += 2.0) { vec3 q = h - vec3(0.10 * e, 0.20, 0.0); float cone = max(length(q.xz * vec2(1.0, 1.7)) * 1.55 + q.y - 0.10, -q.y - 0.12); head = melt(head, cone * 0.6, 0.03); }
      float all = melt(body, head, 0.10);
      // The tail comes around and ends at the nose. Two paws look out.
      float tail = 9.0; for (int i = 0; i < 5; i++) { float a = 3.5 - float(i) * 0.55, b = a - 0.55; tail = min(tail, stick(p, vec3(cos(a) * 0.60, -0.10, sin(a) * -0.46 + 0.06), vec3(cos(b) * 0.60, -0.10, sin(b) * -0.46 + 0.06), 0.068)); }
      all = melt(all, stick(p, vec3(-0.40, -0.12, 0.38), vec3(0.18, -0.13, 0.50), 0.070), 0.05);
      all = melt(all, stick(p, vec3(0.30, -0.10, 0.36), vec3(0.52, -0.13, 0.52), 0.060), 0.05);
      return min(all, 9.0 + tail) * s * 0.8 + 9.0 * step(dial, 0.06);
    }`,
  skin: `vec3 skin(vec3 p, vec3 n) {
    float w = smoothstep(0.10, 1.0, dial), s = mix(0.62, 1.0, w); p.y += 0.20 * w + 0.02; p /= s;
    float fur = 0.86 + 0.28 * noise(p * vec3(60.0, 34.0, 60.0));
    float stripe = smoothstep(0.35, 0.75, sin(p.x * 26.0 + 3.0 * noise(p * 5.0)) * 0.5 + 0.5) * smoothstep(-0.12, 0.12, p.y);
    vec3 c = mix(vec3(0.86, 0.48, 0.20), vec3(0.50, 0.22, 0.08), stripe * 0.8);
    c = mix(vec3(0.96, 0.88, 0.76), c, smoothstep(-0.16, 0.0, p.y));
    vec3 h = p - vec3(0.42, 0.10, 0.27); c = mix(c, vec3(0.96, 0.88, 0.76), smoothstep(0.17, 0.11, length((h - vec3(0.05, -0.06, 0.19)) * vec3(1.0, 1.2, 1.0))));
    // Closed eyes and a nose.
    for (float e = -1.0; e < 2.0; e += 2.0) { vec2 q = vec2(h.x - 0.02 - 0.085 * e, h.y - 0.012 - 5.0 * pow(h.x - 0.02 - 0.085 * e, 2.0)); c = mix(c, vec3(0.10, 0.05, 0.03), step(abs(q.y), 0.009) * step(abs(q.x), 0.042) * step(0.08, h.z)); }
    c = mix(c, vec3(0.75, 0.30, 0.28), smoothstep(0.026, 0.018, length((h - vec3(0.055, -0.028, 0.225)) * vec3(1.0, 1.3, 0.5))));
    return c * fur;
  }`,
});

/** One sheet upright. Light goes through, helium doesn't. */
const WINDOW = net({ ...honeycomb(0.80), size: 0.046, tone: '#94c9c2', bend: 'vec3 bend(vec3 p, float layer) { vShade = 0.9; float w = 0.02 * sin(p.x * 5.0 + time * 1.2) + 0.015 * sin(p.z * 6.0 - time); return vec3(w, p.z, p.x); }' });
const BEAMS = threads({
  count: 90, points: 8, width: 0.0075, strength: 1.6, colour: '#ffe9b8', through: true,
  path: `vec3 path(float s, float id) { float turn = luck.x * 6.2832, r = 0.42 * sqrt(luck.y), x = (fract(luck.z + time * 0.30) - 0.5) * 3.2 + (s - 0.5) * 0.55; vTint.a = sin(s * 3.14159) * smoothstep(1.12, 0.75, abs(x)) * (x > 0.0 ? 0.62 : 0.70); return vec3(x, cos(turn) * r + 0.10, sin(turn) * r); }`,
});
const HELIUM = specks({
  count: 150, solid: true, shine: 1,
  make: (random) => ({ at: [random(), random() * 2 - 1, random() * 2 - 1], colour: '#ff8a5a', size: 0.062 }),
  move: `vec3 move(vec3 p) {
    float throw_ = poked < 7.0 ? poked : -9.0, t = throw_ - p.x * 3.4; vec2 hit = p.yz * 0.62;
    // A straight way in, and a mirror's way out.
    float x = t < 1.0 ? -1.5 + t * 1.45 : -0.05 - (t - 1.0) * 1.05; vec2 off = (t - 1.0) * vec2(0.45 * p.z + 0.2, 0.5 * p.y);
    float shown_ = step(0.0, t) * smoothstep(0.3, 0.5, t) * smoothstep(2.0, 1.5, t); grow = shown_; vTint.a = shown_;
    return vec3(x, hit + (t < 1.0 ? off * 0.6 : off));
  }`,
});
const RINGS = card({
  size: 1.0, paint: `vec4 paint(vec2 p) { return vec4(vec3(1.0, 0.92, 0.75) * exp(-dot(p, p) * 5.0) * 0.10, 1.0); }`,
});

const scenes: Scenes = {
  pencil: { Thing: together(PENCIL, TAPE), radius: 1, room: 1.07, middle: [0.11, -0.12], from: [0.25, 0.32, 1] },
  net: { Thing: together(HAMMOCK, ROPES, CAT), radius: 1, room: 1.46, middle: [-0.23, 0.28], from: [0.25, 0.42, 1] },
  clear: { Thing: together(WINDOW, BEAMS, HELIUM, RINGS), radius: 1, room: 0.96, from: [-0.85, 0.22, 1] },
};

export default scenes;
