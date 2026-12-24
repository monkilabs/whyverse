import type { Scenes, Vec3 } from '@stage';
import { inBall, pick, planet, specks, star, threads, together, volume, WORLDS } from '@stage/things';

const CROWD = specks({
  count: 300, solid: true, shine: 0.25, skin: `${WORLDS} vec3 skin(vec3 n, float seed, vec3 colour) { return world(n, seed, colour); }`,
  noise: true, spin: 0.5,
  make: (random) => {
    const [x, y, z] = inBall(random, 0.42);
    return { at: [x, y, z] as Vec3, colour: pick(random, ['#c98a55', '#5f9fae', '#b56a3c', '#d9b98a', '#7d8f8c', '#9a4a2a', '#2f7480', '#d8cbb0', '#87664a']), size: 0.045 + random() ** 3 * 0.30 };
  },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float s = poked < 8.0 ? sin(clamp(poked / 2.6, 0.0, 1.0) * 3.1416) : 0.0;
      float a = s * (2.0 + seed * 3.0) + time * 0.02 * (seed - 0.5);
      p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
      return p * (1.0 + s * 0.35 * (seed - 0.3)) + 0.012 * vec3(sin(time + seed * 50.0), cos(time * 0.8 + seed * 90.0), 0.0);
    }`,
});

/** A dark ball that crosses the star's face, over and over. The dial makes it bigger. */
const CROSSER = specks({
  count: 1,
  solid: true, shine: 0.1,
  make: () => ({ at: [0, 0, 1.4], colour: '#0a1417', size: 1 }),
  // We see its night side. Only its air lets a thin line of the star's light through.
  skin: 'vec3 skin(vec3 n, float seed, vec3 colour) { return colour * 0.25 + vec3(1.0, 0.45, 0.14) * pow(1.0 - n.z, 9.0) * 1.6; }',
  move: 'vec3 move(vec3 p) { float a = fract(time * 0.085 + 0.42) * 6.2832; grow = mix(0.05, 0.36, dial); return vec3(sin(a) * 1.75, -0.12 + 0.05 * cos(a), cos(a) * 1.6); }',
});

const SEVEN: readonly [out: number, size: number, colour: string, start: number][] = [
  [0.27, 0.055, '#a8492a', 0.3], [0.36, 0.055, '#b98a5a', 2.1], [0.46, 0.04, '#a89a7c', 4.4], [0.57, 0.048, '#4d8fa0', 0.9], [0.71, 0.053, '#5f9c94', 3.3], [0.84, 0.056, '#93a9ac', 5.4], [0.99, 0.04, '#c4ccca', 1.6],
];
const SISTERS = specks({
  count: 7,
  solid: true, shine: 0.2,
  // Lit by their small star in the middle, not by us.
  skin: `${WORLDS} vec3 skin(vec3 n, float seed, vec3 colour) { return world(n, seed, colour) * 1.15; }`,
  make: (_, i) => ({ at: [SEVEN[i]?.[0] ?? 1, SEVEN[i]?.[3] ?? 0, 0], colour: SEVEN[i]?.[2] ?? '#fff', size: (SEVEN[i]?.[1] ?? 0.05) * 2.3 }),
  move: 'vec3 move(vec3 p) { float a = p.y + time * 0.12 / pow(p.x, 1.5); return vec3(cos(a) * p.x, 0.0, sin(a) * p.x); }',
});
/** Their paths, and on request the zone where water could be liquid. */
const PATHS = threads({
  count: 7 + 46, points: 220, width: 0.0035, strength: 1.4, colour: '#e9c9a0',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float a = s * 6.2832, r;
      if (id < 7.0) {
        r = id < 1.0 ? 0.27 : id < 2.0 ? 0.36 : id < 3.0 ? 0.46 : id < 4.0 ? 0.57 : id < 5.0 ? 0.71 : id < 6.0 ? 0.84 : 0.99;
        vTint.a = 0.45;
      } else {
        float k = (id - 7.0) / 45.0;
        r = 0.52 + k * 0.38;
        vTint.rgb = vec3(0.35, 0.85, 0.72); wide = 1.6;
        vTint.a = 0.55 * sin(k * 3.1416) * clamp(poked * 1.4, 0.0, 1.0) * clamp(9.0 - poked, 0.0, 1.0) * (0.6 + 0.4 * sin(a * 2.0 - time));
      }
      return vec3(cos(a) * r, 0.0, sin(a) * r);
    }`,
});

/** Air that leaves the planet and trails away from the star, like the tail of a comet. */
const TRAIL = volume({
  radius: 1.25, steps: 46, at: [0.42, -0.05, -0.15],
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float gust = clamp(poked / 0.8, 0.0, 1.0) * clamp(7.0 - poked, 0.0, 1.0);
      vec3 q = p * 1.25 + vec3(0.42, -0.05, -0.15);
      vec3 way = normalize(vec3(1.0, -0.15, -0.35)); float along = dot(q, way), r = length(q);
      vec3 off = q - way * along; float across = length(off);
      // It leaves on the day side, bends around the planet and gets wider behind it.
      float wide_ = 0.74 + 0.10 * max(along, 0.0);
      vec4 n = soft(vec3(q * 0.42) - way * time * (0.03 + 0.05 * gust)), m = fine(vec3(q * 0.5) + n.xyz * 0.25 - way * time * (0.03 + 0.05 * gust));
      float strand = pow(1.0 - abs(n.g * 0.5 + m.r * 0.5 - 0.5) * 2.0, 10.0);
      float tail = exp(-pow((across - wide_ * 0.62) * 3.4, 2.0)) * smoothstep(-0.2, 0.5, along) * exp(-max(along, 0.0) * 0.9);
      float shell = exp(-max(r - 0.70, 0.0) * 14.0) * step(0.70, r) * 0.6;
      float here = (tail * (0.12 + 1.5 * strand) + shell * (0.4 + strand)) * step(0.695, r) * smoothstep(1.0, 0.7, length(p));
      return vec4(mix(vec3(0.10, 0.55, 0.62), vec3(0.75, 0.95, 0.90), strand) * here * (0.35 + 1.9 * gust), 0.0);
    }`,
});

const scenes: Scenes = {
  crowd: { Thing: CROWD, radius: 1, room: 0.94 },
  shadow: {
    Thing: together(star({ radius: 0.92, colours: ['#7a2a02', '#ffb24a', '#fff0c4'], glow: ['#ffcf8a', '#ffe9cf'], reach: 2.6, activity: 0.4 }), CROSSER),
    radius: 1, room: 1.02, from: [0, 0.03, 1],
  },
  seven: {
    Thing: together(star({ radius: 0.12, colours: ['#4a0a00', '#f0501c', '#ffc890'], glow: ['#ff6a3a', '#ffa080'], reach: 4, activity: 0.8 }), SISTERS, PATHS),
    radius: 1, room: 1.0, from: [0.1, 0.62, 0.85],
  },
  air: {
    Thing: together(planet({ radius: 0.7, ground: { kind: 'cracks', colours: ['#0b3f4c', '#3f7f8a', '#b9d2d2', '#eef4f0'], scale: 1.1 }, air: { colour: '#7fd0d0', amount: 1 }, tilt: 12, spin: 0.5 }), TRAIL),
    radius: 1, room: 0.95,
  },
  rogue: {
    Thing: together(
      // Its own heat glows through the clouds. The dial is the light of a star that it doesn't have.
      planet({ radius: 0.86, ground: { kind: 'bands', colours: ['#7a2a0c', '#0b2a30', '#1f5058', '#6f9a94'], scale: 0.9, shine: 1.3 }, air: { colour: '#3f9a9a', amount: 0.7 }, tilt: 30, spin: 0.4, lamp: true }),
    ),
    radius: 1, room: 1,
  },
  next: {
    Thing: together(
      planet({ radius: 0.72, ground: { kind: 'rough', colours: ['#33160e', '#74381f', '#a8694a', '#d8b08c'], scale: 1.2 }, air: { colour: '#e8895a', amount: 0.6 }, tilt: 8, spin: 0.4, light: [0.8, 0.25, 0.4] }),
      star({ radius: 0.2, at: [0.95, 0.42, -0.5], colours: ['#4a0a00', '#f0501c', '#ffc890'], glow: ['#ff6a3a', '#ffa080'], reach: 4, activity: 1 }),
    ),
    radius: 1, room: 1,
  },
};

export default scenes;
