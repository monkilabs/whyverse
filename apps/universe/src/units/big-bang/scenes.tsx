import type { Scenes } from '@stage';
import { bell, card, GALAXIES, galaxy, inBall, pick, specks, spiralStar, together, volume } from '@stage/things';

/** Everything flies apart from everything else, and cools on the way. A press starts it again. */
const FIRE = volume({
  radius: 1.08, steps: 58, spin: 0.2,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float t = poked < 40.0 ? poked : 30.0, wide = mix(0.02, 1.0, pow(1.0 - exp(-t * 0.42), 0.62)), cool = smoothstep(0.1, 5.5, t);
      vec3 q = p / wide; float r = length(q); if (r > 1.05) return vec4(0.0);
      vec4 w = soft(q * 0.4 + 0.1), a = soft(q * 0.75 + (w.xyz - 0.5) * 0.5), b = fine(q * 0.9 + a.xyz * 0.25);
      vec2 f = vec2(a.r, a.g) * 0.7 + vec2(b.g, b.r) * 0.3 - 0.5;
      // Out of the even glow, threads and knots form.
      float thread = exp(-dot(f, f) * mix(6.0, 260.0, cool)), wall = exp(-f.x * f.x * mix(6.0, 260.0, cool));
      vec3 hot = mix(vec3(1.0, 0.92, 0.78), vec3(1.0, 0.45, 0.12), smoothstep(0.0, 0.45, cool));
      hot = mix(hot, mix(vec3(0.06, 0.42, 0.48), vec3(1.0, 0.66, 0.34), thread), smoothstep(0.35, 0.95, cool));
      vec3 light = hot * (thread * mix(1.0, 3.2, cool) + wall * mix(0.6, 0.12, cool)) * mix(2.4, 1.0, smoothstep(0.0, 0.5, cool));
      return vec4(light * smoothstep(1.0, 0.72, r) * mix(1.4, 1.0, wide), 0.25);
    }`,
});
const BURST = specks({
  count: 16_000, noise: true, spin: 0.2,
  make: (random) => { const [x, y, z] = inBall(random, 0.4); return { at: [x, y, z], colour: '#ffffff', size: 0.007 + random() ** 7 * 0.035, strength: 0.8 }; },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float t = poked < 40.0 ? poked : 30.0;
      float wide = 1.0 - exp(-t * 0.42);
      wide = pow(wide, 0.62) * (t < 40.0 ? 1.0 : 1.0);
      float cool = smoothstep(0.1, 5.5, t);
      vec3 hot = mix(vec3(1.0, 0.97, 0.9), vec3(1.0, 0.6, 0.25), smoothstep(0.0, 0.35, cool));
      hot = mix(hot, vec3(0.85, 0.22, 0.06), smoothstep(0.25, 0.65, cool));
      vTint.rgb = mix(hot, mix(vec3(0.50, 0.86, 0.88), vec3(1.0, 0.72, 0.42), step(0.55, seed)), smoothstep(0.55, 1.0, cool));
      // Out of the even glow, clumps form.
      float n = noise(p * 5.5);
      vec3 q = p + (vec3(noise(p * 4.0 + 3.0), noise(p * 4.0 + 13.0), noise(p * 4.0 + 23.0)) - 0.5) * 0.42 * cool;
      vTint.a *= mix(1.0, 0.2 + 1.5 * n * n, cool);
      grow = mix(3.0, 1.0, smoothstep(0.0, 2.0, t)) * (1.0 + 0.15 * sin(time * 2.0 + seed * 60.0));
      return q * mix(0.012, 1.02, wide);
    }`,
});
const FLASH = card({ size: 1.6, paint: 'vec4 paint(vec2 p) { float t = poked; float f = t < 30.0 ? smoothstep(0.0, 0.1, t) * exp(-t * 1.3) : 0.0; float r = length(p); return vec4(mix(vec3(1.0, 0.75, 0.4), vec3(1.0), f) * f * (exp(-r * r * 5.0) * 1.8 + 0.05 / (r + 0.05)) * smoothstep(1.0, 0.6, r), 1.0); }' });

/** Protons and neutrons, wild while it is hot. As it cools, four at a time stick together: helium. */
const SOUP = specks({
  count: 220, solid: true, noise: true, spin: 0.2,
  skin: `vec3 skin(vec3 n, float seed, vec3 colour) {
    float t = time * 1.4 + seed * 30.0, glow = 0.0;
    for (int i = 0; i < 3; i++) { float a = t + float(i) * 2.0944; vec2 q = vec2(cos(a) * 0.44, sin(a + seed * 6.0) * 0.38); glow += exp(-dot(n.xy - q, n.xy - q) * 10.0); }
    return colour * (0.5 + 0.7 * fbm(n * 3.0 + seed * 20.0)) + mix(colour, vec3(1.0, 0.86, 0.6), 0.45) * glow * 0.7;
  }`,
  make: (random, i) => ({ at: inBall(random, 0.4), colour: i % 2 ? '#c2410c' : '#2b8f97', size: 0.13, strength: 1 }),
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float hot = 1.0 - dial;
      float speed = 0.35 + 3.4 * hot * hot;
      vec3 wild = vec3(noise(vec3(seed * 91.0, time * speed, 1.0)), noise(vec3(seed * 53.0, time * speed, 9.0)), noise(vec3(seed * 77.0, time * speed, 17.0))) - 0.5;
      // Those that end up in helium leave the crowd.
      grow = 1.0 - smoothstep(seed * 0.8, seed * 0.8 + 0.2, dial * 0.86);
      return p + wild * (0.08 + 0.75 * hot);
    }`,
});
const NUCLEI = specks({
  count: 26 * 4, solid: true, noise: true, spin: 0.2,
  skin: `vec3 skin(vec3 n, float seed, vec3 colour) {
    float t = time * 1.4 + seed * 30.0, glow = 0.0;
    for (int i = 0; i < 3; i++) { float a = t + float(i) * 2.0944; vec2 q = vec2(cos(a) * 0.44, sin(a + seed * 6.0) * 0.38); glow += exp(-dot(n.xy - q, n.xy - q) * 10.0); }
    return colour * (0.5 + 0.7 * fbm(n * 3.0 + seed * 20.0)) + mix(colour, vec3(1.0, 0.86, 0.6), 0.45) * glow * 0.7;
  }`,
  make: (_, i) => ({ at: [Math.floor(i / 4), i % 4, 0], colour: i % 2 ? '#c2410c' : '#2b8f97', size: 0.15, strength: 1 }),
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float k = p.x, there = smoothstep(0.25 + 0.55 * fract(k * 0.618), 0.45 + 0.55 * fract(k * 0.618), dial);
      float up = 1.0 - 2.0 * (k + 0.5) / 26.0, a = k * 2.39996;
      vec3 home = vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up)) * (0.45 + 0.42 * fract(k * 0.381));
      vec3 corner = p.y < 0.5 ? vec3(1.0, 1.0, 1.0) : p.y < 1.5 ? vec3(-1.0, -1.0, 1.0) : p.y < 2.5 ? vec3(-1.0, 1.0, -1.0) : vec3(1.0, -1.0, -1.0);
      float turn = time * 0.8 + k;
      corner.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * corner.xz;
      grow = there;
      return home + corner * mix(0.3, 0.046, there) + 0.02 * vec3(sin(time + k), cos(time * 1.2 + k), 0.0);
    }`,
});
const HEAT = volume({
  radius: 1.15, steps: 34,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float hot = 1.0 - dial, r = length(p);
      vec4 n = soft(p * 0.6 + vec3(0.0, time * (0.02 + 0.06 * hot), 0.0)), m = fine(p * 0.8 + n.xyz * 0.4 - time * 0.02);
      float strand = pow(1.0 - abs(n.r * 0.5 + m.g * 0.5 - 0.5) * 2.0, 7.0);
      return vec4(mix(vec3(0.55, 0.12, 0.02), vec3(1.0, 0.62, 0.26), hot * 0.6 + strand * 0.4) * (0.05 + 1.1 * hot * hot) * (0.25 + 1.3 * strand) * smoothstep(1.0, 0.25, r) * 1.5, 0.2);
    }`,
});

/** The first light, all over the sky, here seen as a ball from outside. */
const SKYBALL = card({
  size: 1.02, solid: true,
  paint: /* glsl */ `
    vec4 paint(vec2 p) {
      float r = length(p);
      if (r > 1.0) return vec4(0.0);
      vec3 n = vec3(p, sqrt(1.0 - r * r));
      float a = turn + time * 0.05;
      n.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * n.xz;
      float heat = (noise(n * 4.0 + 3.0) - 0.5) * 0.7 + (noise(n * 11.0) - 0.5) * 1.1 + (noise(n * 22.0 + 9.0) - 0.5) * 0.9 + (noise(n * 45.0) - 0.5) * 0.45;
      float v = 0.5 + heat * dial * 0.95;
      // The more contrast, the finer the spots we can tell apart. The map runs from cold to hot.
      v += ((noise(n * 78.0) - 0.5) * 0.35 + (noise(n * 130.0 + 5.0) - 0.5) * 0.22) * dial * dial;
      vec3 c = mix(vec3(0.0, 0.05, 0.075), vec3(0.0, 0.115, 0.17), smoothstep(0.08, 0.26, v));
      c = mix(c, vec3(0.003, 0.29, 0.30), smoothstep(0.26, 0.40, v));
      c = mix(c, vec3(0.30, 0.64, 0.51), smoothstep(0.38, 0.48, v));
      c = mix(c, vec3(0.81, 0.69, 0.38), smoothstep(0.47, 0.56, v));
      c = mix(c, vec3(0.85, 0.33, 0.0), smoothstep(0.56, 0.68, v));
      c = mix(c, vec3(0.50, 0.05, 0.0), smoothstep(0.68, 0.82, v));
      c = mix(c, vec3(0.33, 0.015, 0.015), smoothstep(0.84, 0.98, v));
      c = mix(vec3(0.86, 0.40, 0.10), c, smoothstep(0.0, 0.35, dial)) * 1.15;
      float light = 0.5 + 0.55 * n.z * 0.0 + 0.55 * sqrt(1.0 - r * r);
      return vec4(c * light, smoothstep(1.0, 0.985, r));
    }`,
});

/** Gas in the dark. On a press, the first stars light up and blow bubbles of clear space around them. */
const GAS = volume({
  radius: 1.15, steps: 58, spin: 0.15,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float r = length(p), on = poked < 60.0 ? poked : 0.7;
      vec4 w = soft(p * 0.38 + 0.4), a = soft(p * 0.7 + (w.xyz - 0.5) * 0.7 + time * 0.002), b = fine(p * 0.9 + a.xyz * 0.3);
      float gas = a.r * 0.55 + b.g * 0.45, strand = pow(1.0 - abs(gas - 0.5) * 2.0, 9.0);
      // Bubbles around the first few: gas that is hot now, and lets light through.
      float clear = 0.0, wall = 0.0;
      for (int i = 0; i < 7; i++) {
        float k = float(i), up = 1.0 - 2.0 * (k + 0.5) / 7.0, t = k * 2.4 + 0.6;
        vec3 at = vec3(cos(t) * sqrt(1.0 - up * up), up, sin(t) * sqrt(1.0 - up * up)) * 0.56;
        float size = 0.40 * smoothstep(0.0, 5.0, on - k * 0.45), d = length(p - at) + (b.r - 0.5) * 0.16;
        clear = max(clear, smoothstep(size, size - 0.10, d)); wall += exp(-pow((d - size) * 16.0, 2.0)) * smoothstep(0.03, 0.12, size);
      }
      float here = smoothstep(1.0, 0.55, r + (w.a - 0.5) * 0.4);
      vec3 light = mix(vec3(0.004, 0.035, 0.045), vec3(0.07, 0.30, 0.32), strand * strand) * (1.0 - clear) * (0.25 + 1.2 * strand) + vec3(1.0, 0.42, 0.13) * wall * (0.25 + strand) * 0.9 + vec3(0.10, 0.30, 0.34) * clear * 0.12;
      return vec4(light * here * 1.9, (0.4 + 5.0 * strand) * (1.0 - clear) * here);
    }`,
});
const FIRST = specks({
  count: 46 * 3,
  make: (random, i) => {
    const k = Math.floor(i / 3);
    const a = k * 2.39996;
    const out = 0.12 + 0.8 * Math.sqrt(k / 46);
    return { at: [Math.cos(a) * out, Math.sin(a) * out * 0.82, bell(random) * 0.02 + ((k * 37) % 46) / 46], colour: ['#ffffff', '#a8dcf0', '#4f9fc4'][i % 3] ?? '#fff', size: (1 + ((k * 13) % 7) * 0.22) * ([0.022, 0.08, 0.26][i % 3] ?? 0.1), strength: [5, 0.8, 0.2][i % 3] ?? 1 };
  },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float order = fract(p.z);
      // Before a press only a few shine.
      float lit = poked < 60.0 ? smoothstep(order * 3.6, order * 3.6 + 0.4, poked) : step(order, 0.2);
      float burst = poked < 60.0 ? exp(-pow((poked - order * 3.6 - 0.3) * 4.0, 2.0)) : 0.0;
      grow = lit * (1.0 + 0.14 * sin(time * 2.4 + order * 40.0)) + burst * 1.4;
      return vec3(p.xy, (order - 0.5) * 0.4);
    }`,
});

/** A flight back through time: galaxies rush by, get smaller and redder, and at the end there is one red smudge. */
const TUNNEL = specks({
  count: 1500, paint: GALAXIES,
  make: (random) => {
    const a = random() * Math.PI * 2;
    const deep = random();
    const out = 0.24 + 0.9 * Math.sqrt(random());
    return { at: [Math.cos(a) * out, Math.sin(a) * out, deep], colour: pick(random, ['#9fd8e8', '#ffe2b8', '#cfeaf0', '#ffc08a']), size: 0.05 + random() ** 3 * 0.22, strength: 1 };
  },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      // What is deeper is older. The dial moves us along.
      float z = fract(p.z + dial * 2.0 + time * 0.004);
      vTint.a *= smoothstep(0.0, 0.12, z) * smoothstep(1.0, 0.7, z) * (1.0 - 0.72 * dial);
      vTint.rgb = mix(vTint.rgb, vTint.rgb * vec3(1.0, 0.45, 0.32), dial);
      grow = 0.4 + z * 1.3;
      return vec3(p.xy * (0.35 + z * 1.0), -1.6 + z * 2.6);
    }`,
});
const MOM = card({
  size: 0.72,
  paint: /* glsl */ `
    vec4 paint(vec2 p) {
      float near = smoothstep(0.45, 1.0, dial);
      vec2 q = p / mix(0.08, 1.0, near);
      q = mat2(0.86, -0.5, 0.5, 0.86) * q; q.y *= 1.35;
      float r = length(q);
      float lump = fbm(vec3(q * 6.0 + fbm(vec3(q * 9.0, 4.0)) * 1.4, time * 0.05 + 2.0)); lump = lump * lump * 2.2;
      float body = exp(-r * r * 9.0) * 1.3 + exp(-dot(q - vec2(0.24, 0.1), q - vec2(0.24, 0.1)) * 40.0) * 0.8 + exp(-dot(q + vec2(0.2, 0.16), q + vec2(0.2, 0.16)) * 55.0) * 0.6;
      vec3 c = mix(vec3(0.70, 0.07, 0.02), vec3(1.0, 0.60, 0.28), smoothstep(0.2, 1.1, body));
      return vec4(c * body * (0.55 + 0.9 * lump) * near * smoothstep(1.0, 0.7, length(p)), 1.0);
    }`,
});

/** Its haze: first the blue goes out, and what remains is an ember. */
const HAZE = galaxy({
  arms: 2, twist: 3.1, stars: 1, spin: 0.25, shown: '(1.0 - 0.94 * smoothstep(0.35, 1.0, dial))',
  change: 'light = mix(light, vec3(dot(light, vec3(0.5, 0.3, 0.1))) * vec3(1.5, 0.42, 0.14), smoothstep(0.05, 0.6, dial)); glow = 1.0 - 0.85 * smoothstep(0.1, 0.9, dial);',
});
/** A galaxy grows old: the blue stars go first, the red ones last. */
const FADING = specks({
  count: 20_000, spin: 0.25,
  make: (random, i) => { const one = spiralStar(random, i, 2, 3.1); return { ...one, size: one.size * 0.62 }; },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float blue = smoothstep(-0.05, 0.3, vTint.b - vTint.r);
      float life = mix(0.3 + 0.68 * pow(seed, 0.5), 0.12 + 0.3 * seed, blue);
      float left = smoothstep(life + 0.02, life - 0.05, dial);
      float last = exp(-pow((dial - life) * 26.0, 2.0));
      vTint.rgb = mix(vTint.rgb, vec3(1.0, 0.3, 0.14), smoothstep(0.15, 0.7, dial) * (1.0 - blue));
      vTint.a *= (left + last * 0.7) * mix(0.35, 1.0, smoothstep(0.1, 0.5, dial));
      grow = 1.0 + last * 1.4;
      return p * (1.0 + dial * 0.12);
    }`,
});

const scenes: Scenes = {
  bang: { Thing: together(FIRE, BURST, FLASH), radius: 1, room: 1.01 },
  soup: { Thing: together(HEAT, SOUP, NUCLEI), radius: 1, room: 1.14 },
  glow: { Thing: SKYBALL, radius: 1, room: 1 },
  dawn: { Thing: together(GAS, FIRST), radius: 1, room: 0.98, from: [0, 0, 1] },
  far: { Thing: together(TUNNEL, MOM), radius: 1, room: 1.47, from: [0, 0, 1] },
  end: { Thing: together(HAZE, FADING), radius: 1, room: 0.86, middle: [-0.07, -0.1], from: [0, 0.62, 0.85] },
};

export default scenes;
