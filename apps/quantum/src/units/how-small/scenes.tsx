import type { Backdrop, Scenes } from '@stage';
import { specks, threads, together, volume } from '@stage/things';

export const backdrop: Backdrop = 'motes';

/** A crystal of salt: two kinds of atoms in rows. The dial flies into it, until only a few are left in view. */
const CRYSTAL = specks({
  count: 15 ** 3, solid: true, spin: 0.6, shine: 0.75, noise: true,
  make: (_, i) => {
    const [x, y, z] = [i % 15, Math.floor(i / 15) % 15, Math.floor(i / 225)];
    const kind = (x + y + z) % 2;
    return { at: [x - 7, y - 7, z - 7], colour: kind ? '#e2a23c' : '#0f7f86', size: kind ? 0.74 : 1.2 };
  },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float near_ = mix(0.088, 0.44, dial * dial);
      vec3 q = p * near_;
      // A cube with worn corners, as salt grows.
      vec3 a = abs(p) / 6.4;
      float cube = pow(pow(a.x, 7.0) + pow(a.y, 7.0) + pow(a.z, 7.0), 1.0 / 7.0) + 0.16 * noise(p * 0.7 + 3.0);
      float r = length(q);
      grow = near_ * 0.94 * step(cube, 1.03) * mix(1.0, smoothstep(1.12, 0.8, r), smoothstep(0.35, 0.7, dial));
      vTint.a *= step(0.01, grow);
      // What lies deeper in the crystal gets less light.
      vShade = mix(1.0, 0.45, smoothstep(0.75, 0.2, dial) * smoothstep(0.95, 0.55, cube)) * mix(1.0, 0.55 + 0.45 * smoothstep(-0.4, 0.7, dot(q, vec3(-0.4, 0.75, 0.4))), 0.8);
      q += near_ * 0.055 * vec3(sin(time * 5.0 + seed * 50.0), cos(time * 5.7 + seed * 70.0), sin(time * 4.6 + seed * 90.0)) * dial;
      return q;
    }`,
  // Close up, an atom has no hard skin: its edge is a little uneven and alive.
  skin: `vec3 skin(vec3 n, float seed, vec3 colour) {
    float f = fbm(n * 3.2 + seed * 40.0 + vec3(0.0, time * 0.15, 0.0));
    return colour * (0.7 + 0.65 * f) + colour * colour * pow(1.0 - n.z, 2.0) * 0.5;
  }`,
});

/** Where an electron of hydrogen may be. The dial goes through three of its shapes: the more likely, the brighter. */
const CLOUD = volume({
  radius: 1.02, steps: 56, spin: 0.5, tilt: [0.3, 0, 0.34],
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float r = length(p), c = p.y / max(r, 0.001);
      // Real formulas, in units that fit the picture: 1s, 2p and 3d.
      float s1 = exp(-r * 6.0) * 2.2;
      float p2 = r * r * exp(-r * 7.6) * c * c * 88.0;
      float d3 = pow(r, 4.0) * exp(-r * 9.4) * pow(3.0 * c * c - 1.0, 2.0) * 300.0;
      float a = smoothstep(0.4, 0.2, dial), b = smoothstep(0.2, 0.4, dial) * smoothstep(0.8, 0.6, dial), d = smoothstep(0.6, 0.8, dial);
      float likely = s1 * a + p2 * b + d3 * d;
      vec4 n = soft(p * 0.7 + vec3(0.0, time * 0.012, 0.0));
      vec4 m = fine(p * 0.9 - n.xyz * 0.2);
      float grainy = 0.15 + 1.5 * smoothstep(0.3, 0.75, n.r * 0.4 + m.g * 0.6);
      float here = likely * grainy * smoothstep(1.0, 0.8, r);
      // From teal, where it is hardly ever, to sand and white, where it is most often.
      vec3 tone = mix(vec3(0.02, 0.32, 0.36), vec3(0.30, 0.82, 0.72), smoothstep(0.03, 0.34, likely));
      tone = mix(tone, vec3(1.0, 0.74, 0.36), smoothstep(0.34, 0.8, likely));
      // Faint shells of equal chance, like lines on a map.
      float level = abs(fract(log2(likely + 0.002) * 1.0) - 0.5);
      tone *= 1.0 + 0.9 * smoothstep(0.44, 0.5, level);
      return vec4(tone * here * 3.0 * (0.5 + likely), here * 1.6);
    }`,
});
const NUCLEUS = specks({ count: 2, make: (_, i) => ({ at: [0, 0, 0], colour: i ? '#ee7a3a' : '#fff4dc', size: i ? 0.13 : 0.035, strength: i ? 0.9 : 6 }) });

const PLACES = /* glsl */ `
  vec3 shell(float n, float count, float r) { float up = 1.0 - 2.0 * (n + 0.5) / count, a = n * 2.39996; return vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up)) * r; }
  float small() { return poked < 9.0 ? mix(1.0, 0.006, smoothstep(0.0, 1.8, poked) * smoothstep(8.6, 7.0, poked)) : 1.0; }
`;
/** Protons and neutrons, packed. A press shrinks them to what they would be inside an atom of this size. */
const CORE = specks({
  count: 92, solid: true, spin: 1.6, shine: 0.55,
  make: (_, i) => ({ at: [i, 0, 0], colour: (i * 7) % 12 < 5 ? '#c2410c' : '#2b8f97', size: 0.4 }),
  move: `${PLACES}
    vec3 move(vec3 p) {
      float n = p.x;
      float out_ = n < 4.0 ? 0.16 : n < 20.0 ? 0.42 : n < 50.0 ? 0.68 : 0.86;
      vec3 q = n < 4.0 ? shell(n, 4.0, out_) : n < 20.0 ? shell(n - 4.0, 16.0, out_) : n < 50.0 ? shell(n - 20.0, 30.0, out_) : shell(n - 50.0, 42.0, out_);
      q *= 1.0 + 0.05 * (seed - 0.5);
      q += 0.016 * vec3(sin(time * 9.0 + n * 3.0), cos(time * 8.0 + n * 5.0), sin(time * 10.0 + n * 7.0));
      vShade = mix(0.12, 1.0, smoothstep(0.45, 0.9, length(q)));
      float s = small();
      grow = s; vTint.a = 1.0;
      return q * s;
    }`,
  // Inside each one, three quarks and their glue shine through.
  skin: `vec3 skin(vec3 n, float seed, vec3 colour) {
    float t = time * 1.4 + seed * 30.0;
    float glow = 0.0;
    for (int i = 0; i < 3; i++) { float a = t + float(i) * 2.0944; vec3 q = vec3(cos(a) * 0.46, sin(a * 1.0 + seed * 6.0) * 0.4, 0.3); glow += exp(-dot(n.xy - q.xy, n.xy - q.xy) * 9.0); }
    float web = pow(1.0 - abs(2.0 * fbm(vec3(n.xy * 2.4, seed * 20.0 + time * 0.25)) - 1.0), 5.0);
    return colour * (0.42 + 0.35 * web) + mix(colour, vec3(1.0, 0.86, 0.6), 0.45) * glow * 0.75;
  }`,
});
/** The rest of the atom, which comes into view when the core gets small. */
const AROUND = volume({
  steps: 34, spin: 0.4,
  look: `
    vec4 look(vec3 p) {
      float on = poked < 9.0 ? smoothstep(0.7, 2.0, poked) * smoothstep(8.6, 7.4, poked) : 0.0;
      float r = length(p); vec4 n = soft(p * 0.7 + time * 0.008), m = fine(p * 0.8 + n.rgb * 0.2);
      float here = exp(-r * 3.0) * (0.3 + 1.1 * smoothstep(0.3, 0.8, n.g * 0.5 + m.r * 0.5)) * smoothstep(1.0, 0.75, r) * on;
      return vec4(mix(vec3(0.06, 0.5, 0.52), vec3(0.6, 0.95, 0.85), here) * here * 1.1, 0.0);
    }`,
});

/** Three quarks, tied together. A press pulls one out until the tie snaps, and out of its energy come two new ones. */
const TRIO = /* glsl */ `
  vec3 quark(float n) {
    float a = n * 2.0944 + time * 0.9;
    return vec3(cos(a), 0.35 * sin(a * 1.0 + time * 0.7), sin(a)) * (0.44 + 0.05 * sin(time * 3.1 + n * 2.0));
  }
  float pull() { return poked < 6.0 ? smoothstep(0.0, 1.5, poked) * (1.0 - smoothstep(1.5, 1.62, poked)) : 0.0; }
  float after() { return poked < 6.0 ? smoothstep(1.55, 1.7, poked) * smoothstep(6.0, 4.6, poked) : 0.0; }
  const vec3 OUT_ = vec3(0.927, 0.324, 0.185);
`;
const QUARKS = specks({
  count: 5, solid: true, shine: 0.9,
  make: (_, i) => ({ at: [i, 0, 0], colour: ['#c8301a', '#1f8f6b', '#1c6fa8', '#d9a13a', '#c8301a'][i] ?? '#fff', size: i < 3 ? 0.27 : 0.22 }),
  move: `${TRIO} vec3 move(vec3 p) {
    if (p.x < 0.5) return quark(0.0) + OUT_ * pull() * 0.75;
    if (p.x < 2.5) return quark(p.x);
    // The new pair flies off together. The old three are complete again.
    grow = after();
    float t = max(poked - 1.55, 0.0);
    return OUT_ * (0.75 + t * 0.14) + 0.12 * vec3(cos(time * 4.0 + (p.x - 3.0) * 3.14159), sin(time * 4.0 + (p.x - 3.0) * 3.14159), 0.0);
  }`,
  skin: `vec3 skin(vec3 n, float seed, vec3 colour) {
    float f = fbm(n * 2.6 + vec3(seed * 30.0, time * 0.5, 0.0));
    return colour * (0.55 + 0.6 * f) + mix(colour, vec3(1.0, 0.95, 0.8), 0.5) * pow(max(n.z, 0.0), 5.0) * (0.5 + 1.1 * f);
  }`,
});
/** The glue: strings that hold the quarks, many fine threads each. Pulled, they get tighter and brighter. */
const GLUE = threads({
  count: 3 * 26, points: 70, width: 0.006, strength: 1.7,
  colour: (random) => (random() < 0.45 ? '#e9d8a6' : random() < 0.6 ? '#ee7a3a' : '#94d2bd'),
  helpers: TRIO,
  path: `vec3 path(float s, float id) {
    float q = mod(id, 3.0);
    vec3 a = quark(q), b = quark(mod(q + 1.0, 3.0));
    float stretch = pull();
    if (q < 0.5) a += OUT_ * stretch * 0.75;
    if (q > 1.5) b += OUT_ * stretch * 0.75;
    vec3 way = b - a;
    vec3 u = normalize(cross(way, vec3(0.2, 1.0, 0.1))), v = normalize(cross(way, u));
    float room = sin(s * 3.14159), t = time * (1.2 + luck.y * 2.0);
    float tight = q == 1.0 ? 1.0 : 1.0 - 0.55 * stretch;
    float w = luck.x * 6.2832 + s * (3.0 + luck.z * 6.0) - t * 1.7;
    float far = (0.03 + 0.11 * luck.w) * room * tight * (0.8 + 0.4 * noise(vec3(s * 3.0, t, id)));
    vTint.a = (0.18 + 0.75 * pow(noise(vec3(s * 9.0 - t * 1.5, id, 1.0)), 2.0)) * (1.0 + stretch * 0.8) * smoothstep(0.0, 0.25, room);
    return a + way * s + (u * cos(w) + v * sin(w)) * far;
  }`,
});
const BAG = volume({
  radius: 0.98, steps: 36,
  look: `vec4 look(vec3 p) {
    float r = length(p); vec4 n = soft(p * 0.8 + vec3(0.0, time * 0.02, 0.0)), m = fine(p * 0.7 + n.rgb * 0.35 - time * 0.01);
    float froth = 1.0 - smoothstep(0.0, 0.16, abs(n.r * 0.5 + m.b * 0.5 - 0.5));
    float here = smoothstep(1.0, 0.55, r) * (0.12 + 0.9 * froth * froth);
    return vec4(mix(vec3(0.02, 0.26, 0.30), vec3(0.20, 0.52, 0.48), froth) * here, here * 0.5);
  }`,
});

/** An endless dive: shell after shell comes towards us, and in the middle there is always one more. */
const DIVE = threads({
  count: 300, points: 96, width: 0.0034, strength: 1.35, colour: '#ffffff', tilt: [0.35, 0, 0.12], spin: 0.5,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      // Twelve shells, each a third of the size of the one around it.
      float which = mod(id, 12.0), deep = which - fract(dial * 7.0 + time * 0.035) * 1.0;
      float count_ = floor(dial * 7.0 + time * 0.035) + which;
      float r = 1.55 * pow(0.62, deep);
      float a = s * 6.2832;
      float kind = mod(count_, 3.0);
      float tip = luck.x * 3.1416, turn_ = luck.y * 6.2832 + time * (kind - 1.0) * 0.05;
      vec3 p = vec3(cos(a), sin(a), 0.0);
      // Three kinds of shells: great circles, circles of latitude, and circles that tremble.
      if (kind < 0.5) { p.yz = vec2(p.y * cos(tip), p.y * sin(tip)); }
      else if (kind < 1.5) { float up = luck.x * 1.9 - 0.95; p = vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up)); }
      else { p *= 1.0 + 0.05 * sin(a * floor(5.0 + luck.z * 7.0) + time * 1.5); p.yz = vec2(p.y * cos(tip), p.y * sin(tip)); }
      p.xz = mat2(cos(turn_), sin(turn_), -sin(turn_), cos(turn_)) * p.xz;
      float run = pow(0.5 + 0.5 * cos(a * 1.0 + luck.w * 40.0 - time * (0.3 + luck.z)), 8.0);
      vec3 tone = kind < 0.5 ? vec3(0.58, 0.82, 0.74) : kind < 1.5 ? vec3(0.91, 0.62, 0.30) : vec3(0.95, 0.88, 0.68);
      vTint = vec4(tone, (0.09 + 0.75 * run) * smoothstep(1.35, 0.7, r) * smoothstep(0.003, 0.03, r));
      return p * r;
    }`,
});

const scenes: Scenes = {
  atoms: { Thing: CRYSTAL, radius: 1, room: 0.86, from: [0.5, 0.42, 0.76] },
  cloud: { Thing: together(CLOUD, NUCLEUS), radius: 1, room: 0.8 },
  core: { Thing: together(CORE, AROUND), radius: 1, room: 0.94 },
  quarks: { Thing: together(BAG, QUARKS, GLUE), radius: 1, room: 0.9 },
  end: { Thing: together(DIVE, specks({ count: 1, make: () => ({ at: [0, 0, 0], colour: '#fff4dc', size: 0.05, strength: 5 }) })), radius: 1, room: 0.94 },
};

export default scenes;
