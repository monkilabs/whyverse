import type { Scenes } from '@stage';
import { bell, GALAXIES, galaxy, inBall, pick, specks, threads, together, volume, WORLDS } from '@stage/things';

/** A hundred balls: 5 for what we know, 27 for dark matter, 68 for dark energy. A press sorts them. */
const HUNDRED = specks({
  count: 100, solid: true, spin: 0.6, shine: 1,
  make: (_, i) => ({ at: [i, i < 5 ? 0 : i < 32 ? 1 : 2, 0], colour: i < 5 ? '#ffb24a' : i < 32 ? '#0a9396' : '#0b2f38', size: 0.25 }),
  // What we know has a face. Dark matter is only a haze in the glass, and dark energy not even that.
  skin: `${WORLDS} vec3 skin(vec3 n, float seed, vec3 colour) {
    if (colour.r > 0.5) return world(n, seed, vec3(0.80, 0.50, 0.24)) * 1.1 + vec3(1.0, 0.6, 0.2) * pow(1.0 - n.z, 3.0) * 0.6;
    vec3 q = vec3(n.xy * 1.6, seed * 30.0 + time * 0.08); float smoke = 1.0 - abs(fbm(q + fbm(q * 1.7) * 1.4) - 0.47) * 6.0;
    if (colour.g > 0.2) return colour * (0.18 + 0.95 * pow(max(smoke, 0.0), 2.0)) + vec3(0.35, 0.8, 0.75) * pow(1.0 - n.z, 3.0) * 0.4;
    return colour * (0.5 + 0.5 * n.z) + vec3(0.12, 0.34, 0.38) * pow(1.0 - n.z, 2.5);
  }`,
  move: /* glsl */ `
    vec3 ball(float n, float count, float r) {
      float k = n + 0.5, up = 1.0 - 2.0 * k / count, a = k * 2.39996;
      return vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up)) * r;
    }
    vec3 move(vec3 p) {
      float n = mod(p.x * 37.0, 100.0);
      // Three shells, one inside the other, all mixed.
      vec3 mixed = n < 8.0 ? ball(n, 8.0, 0.3) : n < 34.0 ? ball(n - 8.0, 26.0, 0.58) : ball(n - 34.0, 66.0, 0.86);
      vec3 sorted = p.y < 0.5 ? ball(p.x, 5.0, 0.16) + vec3(-0.78, 0.62, 0.0)
                  : p.y < 1.5 ? ball(p.x - 5.0, 27.0, 0.36) + vec3(-0.5, -0.42, 0.0) : ball(p.x - 32.0, 68.0, 0.56) + vec3(0.5, 0.12, 0.0);
      float go = smoothstep(0.0, 1.0, (poked - seed * 0.7) / 1.1) * smoothstep(9.5, 8.0, poked);
      float glow = step(p.y, 0.5) * (0.12 * sin(time * 3.0 + p.x));
      grow = (1.0 + glow) * mix(1.0, 0.86, go);
      vec3 q = mix(mixed, sorted, go);
      return q + vec3(0.0, sin(go * 3.1416) * 0.25, 0.0) + 0.012 * vec3(sin(time + p.x), cos(time * 0.9 + p.x * 2.0), 0.0);
    }`,
});

const GALAXY = galaxy({ arms: 2, twist: 3, radius: 0.5, spin: 0.7, stars: 26_000 });
/** The ball of dark matter around it. Drawn only because you asked: nobody can see it. */
const HALO = volume({
  radius: 1.05, steps: 46, spin: 0.15,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float on = 0.10 + 1.0 * clamp(poked * 0.9, 0.0, 1.0) * clamp((9.0 - poked) * 0.6, 0.0, 1.0);
      vec4 n = soft(p * 0.38 + time * 0.003), m = fine(p * 0.5 + n.xyz * 0.45);
      float r = length(p + (n.xyz - 0.5) * 0.18), strand = pow(1.0 - abs(n.g * 0.5 + m.r * 0.5 - 0.5) * 2.0, 8.0);
      // Many small lumps swim in the large one.
      float lumps = pow(max(m.b * n.r * 2.3 - 0.35, 0.0), 1.5);
      float here = (exp(-r * 3.4) * (0.35 + 1.0 * strand) + lumps * exp(-r * 1.8) * 0.9) * smoothstep(1.0, 0.62, r);
      return vec4(mix(vec3(0.02, 0.26, 0.30), vec3(0.30, 0.78, 0.74), clamp(strand * 0.8 + lumps, 0.0, 1.0)) * here * on * 2.6, 0.0);
    }`,
});

/**
 * The web: threads run where two soft random fields are both even, thin walls where one of them is, and where
 * three meet there are knots: clusters of galaxies. The dial lets gravity work, from a nearly even mist to today.
 */
const WEB = volume({
  radius: 1.08, steps: 84, spin: 0.2,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      vec4 w = soft(p * 0.6 + 0.2), a = soft(p * 1.25 + (w.xyz - 0.5) * 0.28), b = fine(p * 1.15 + (w.yzx - 0.5) * 0.2);
      vec3 f = vec3(a.r, a.g, a.b) * 0.74 + vec3(b.r, b.g, b.b) * 0.26 - 0.5;
      float sharp = mix(12.0, 1150.0, pow(dial, 1.5));
      float wall = exp(-f.x * f.x * sharp), thread = exp(-(f.x * f.x + f.y * f.y) * sharp), knot = exp(-dot(f, f) * sharp * 0.7);
      float gone = mix(0.55, 0.03, dial);
      float here = smoothstep(1.0, 0.7, length(p));
      vec3 light = vec3(0.03, 0.26, 0.30) * wall * gone * 2.0 + mix(vec3(0.01, 0.46, 0.52), vec3(1.15, 0.50, 0.14), smoothstep(0.35, 0.95, thread)) * thread * mix(0.22, 1.9, dial) + vec3(1.0, 0.86, 0.62) * knot * mix(0.0, 16.0, dial * dial);
      return vec4(light * here * mix(0.5, 1.0, dial), 0.7 * here);
    }`,
});

/** Galaxies in a space that grows. The dial moves them apart, and they themselves stay as large as they are. */
const RAISINS = specks({
  count: 260, spin: 0.35, paint: GALAXIES,
  make: (random) => { const [x, y, z] = inBall(random, 0.36); return { at: [x, y, z], colour: pick(random, ['#9fd8e8', '#ffd09a', '#cfeaf0', '#ff9f6a']), size: 0.12 + random() ** 2 * 0.16, strength: 1.2 }; },
  // What moves away faster looks redder.
  move: 'vec3 move(vec3 p) { float s = mix(0.3, 1.05, dial * dial * 0.4 + dial * 0.6); vTint.rgb = mix(vTint.rgb, vTint.rgb * vec3(1.15, 0.42, 0.24), smoothstep(0.45, 1.25, length(p) * s)); vTint.a *= mix(0.10, 0.62, dial); return p * s * (1.0 + 0.004 * sin(time)); }',
});
/** The net of space between them. */
const SPACE = threads({
  count: 3 * 36, points: 40, width: 0.0028, strength: 1.1, spin: 0.35, colour: '#94d2bd',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float s_ = mix(0.3, 1.05, dial * dial * 0.4 + dial * 0.6), way = floor(id / 36.0), k = mod(id, 36.0);
      vec2 at = (vec2(mod(k, 6.0), floor(k / 6.0)) - 2.5) * 0.36;
      float along = s * 2.0 - 1.0;
      vec3 q = way < 1.0 ? vec3(along, at) : way < 2.0 ? vec3(at.x, along, at.y) : vec3(at, along);
      vTint.a = 0.42 * smoothstep(1.02, 0.55, length(q)) * mix(0.8, 0.45, dial);
      return q * s_;
    }`,
});

/** Two slices of the sky, with us in the middle. Galaxies gather in threads and bubbles. */
const MAP = specks({
  count: 90_000, noise: true, spin: 0.12,
  make: (random, i) => {
    const out = 0.03 + 0.97 * random() ** 0.62;
    const around = (i % 2 ? 0 : Math.PI) + (random() - 0.5) * 2;
    return { at: [Math.cos(around) * out, bell(random) * 0.03 * out, Math.sin(around) * out], colour: '#ffcf8a', size: 0.0065 + random() ** 6 * 0.012, strength: 1.1 };
  },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float r = length(p.xz);
      vec3 q = vec3(p.xz * 9.0, 3.0);
      float cell = abs(noise(q) - 0.5) * 2.0, fine = abs(noise(q * 2.3 + 7.0) - 0.5) * 2.0;
      float thread = smoothstep(0.42, 0.0, min(cell, fine * 1.25));
      vTint.a *= 0.1 + 1.1 * thread * step(seed, 0.25 + thread);
      vTint.rgb = mix(vec3(0.55, 0.88, 0.86), mix(vec3(1.0, 0.80, 0.48), vec3(1.0, 0.34, 0.16), smoothstep(0.5, 1.0, r)), smoothstep(0.1, 0.5, r));
      float t = poked < 20.0 ? poked * 0.28 : 9.0;
      float edge = exp(-pow((r - t) * 14.0, 2.0));
      vTint.a *= poked < 20.0 ? smoothstep(t + 0.02, t - 0.02, r) * 0.9 + 0.1 : 1.0;
      grow = 1.0 + edge * 2.0;
      return p;
    }`,
});

const scenes: Scenes = {
  share: { Thing: HUNDRED, radius: 1.05, room: 1.0, from: [0, 0.12, 1] },
  dark: { Thing: together(HALO, GALAXY), radius: 1, room: 0.9, from: [0.1, 0.5, 0.86] },
  web: { Thing: WEB, radius: 1, room: 0.97 },
  push: { Thing: together(SPACE, RAISINS), radius: 1, room: 1.0 },
  doubt: { Thing: MAP, radius: 1, room: 0.98, from: [0, 0.8, 0.62] },
};

export default scenes;
