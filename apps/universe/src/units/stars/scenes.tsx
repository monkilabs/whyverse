import type { Scenes } from '@stage';
import { card, inBall, pick, specks, star, together, volume } from '@stage/things';
import { Pulsar } from './scene/Pulsar';

/** Glowing gas, and in it pillars of dark dust, which the young stars above them light up and wear away. */
const CLOUD = volume({
  radius: 1.12, steps: 58, spin: 0.25,
  look: /* glsl */ `
    float dust_(vec3 p, out float big) {
      vec3 q = p + (soft(p * 0.42 + 0.13).xyz - 0.5) * 0.55;
      big = soft(q * 0.55).r * 0.52 + fine(q * 0.62).g * 0.32 + fine(q * 1.7).r * 0.16;
      float column = soft(vec3(q.x * 0.62, q.y * 0.07 + 0.2, q.z * 0.62)).b;
      return (column - 0.50) * 4.2 + (big - 0.5) * 3.0 - (p.y + 0.12) * 1.5 - 2.2 * pow(length(p), 5.0);
    }
    vec4 look(vec3 p) {
      float r = length(p * vec3(0.94, 1.02, 0.94)), big, other;
      float here = smoothstep(0.98, 0.5, r + (soft(p * 0.7).a - 0.5) * 0.5) * smoothstep(1.0, 0.86, length(p));
      if (here < 0.01) return vec4(0.0);
      float d = dust_(p, big), towards = dust_(p + normalize(vec3(-0.15, 0.75, 0.35) - p) * 0.085, other);
      float dense = smoothstep(0.0, 0.35, d) * here;
      float rim = clamp((d - towards) * 1.5, 0.0, 1.0) * smoothstep(-0.04, 0.12, d) * smoothstep(0.55, 0.08, d);
      vec3 gas = mix(vec3(0.03, 0.34, 0.40), vec3(0.30, 0.76, 0.72), smoothstep(0.35, 0.75, big)) * pow(big * 1.45, 4.0) * 0.85;
      gas += vec3(0.75, 0.30, 0.10) * pow(max(big - 0.42, 0.0) * 2.4, 2.0) * smoothstep(0.35, -0.5, p.y) * 1.1;
      vec3 light = gas * (1.0 - dense) + vec3(1.0, 0.68, 0.34) * rim * 5.0 + vec3(0.30, 0.12, 0.04) * dense * 0.55;
      return vec4(light * here * 1.35, dense * 11.0 + 0.25 * here);
    }`,
});

const BABIES = specks({
  count: 150,
  spin: 0.18,
  make: (random) => {
    const at = inBall(random, 0.55);
    return { at: [at[0] * 0.9, at[1] * 0.9, at[2] * 0.7], colour: pick(random, ['#cfeaff', '#ffffff', '#ffe9cc']), size: 0.022 + random() ** 4 * 0.10, strength: 2.4 };
  },
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float mine = seed * 2.4;
      float lit = seed < 0.22 ? 1.0 : smoothstep(mine, mine + 0.25, poked) * smoothstep(14.0, 10.0, poked);
      float flash = exp(-pow((poked - mine - 0.2) * 5.0, 2.0));
      grow = lit * (1.0 + 0.25 * sin(time * 2.0 + seed * 40.0)) + flash * 1.6;
      return p;
    }`,
});

/** What is left of a star: a shell of torn threads that grows, and inside it the pale glow of what drives it. A press starts it anew. */
const BLAST = volume({
  radius: 1.1, steps: 60, spin: 0.2, tilt: [0.2, 0, 0.35],
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float t = poked < 60.0 ? 1.0 - exp(-poked * 0.5) : 1.0, size = mix(0.07, 0.86, t);
      vec3 q = p / size; float r = length(q);
      if (r > 1.24) return vec4(0.0);
      vec3 w = q + (soft(q * 0.5 + 0.3).xyz - 0.5) * 0.55;
      vec4 a = soft(w * 0.62), b = fine(w * 0.75 + a.xyz * 0.12), c = fine(w * 1.9 + b.xyz * 0.1);
      // It pushed farther where there was less in its way.
      float edge = 0.80 + (a.a - 0.5) * 0.42;
      float shell = exp(-pow((r - edge) * 5.5, 2.0)) + 0.45 * exp(-pow((r - edge * 0.66) * 5.0, 2.0));
      float ridge = pow(1.0 - abs(a.r * 0.45 + b.g * 0.55 - 0.5) * 2.0, 30.0), thin = pow(1.0 - abs(b.b * 0.5 + c.r * 0.5 - 0.5) * 2.0, 24.0);
      float threads = (ridge * 1.9 + thin * 1.1) * (0.05 + 3.4 * pow(c.g, 3.0));
      vec3 tone = mix(vec3(0.95, 0.30, 0.06), vec3(1.0, 0.70, 0.34), smoothstep(0.4, 0.65, b.r));
      tone = mix(tone, vec3(0.20, 0.78, 0.76), smoothstep(0.50, 0.62, a.b));
      vec3 light = tone * threads * shell * 1.9 / size;
      light += vec3(0.24, 0.58, 0.66) * smoothstep(0.92, 0.1, r) * pow(a.g * 0.5 + b.r * 0.6, 2.0) * 0.55;
      return vec4(light * mix(4.0, 1.0, smoothstep(0.0, 0.7, t)), threads * shell * 1.6);
    }`,
});

/** The flash itself, for a moment brighter than everything. */
const FLASH = specks({
  count: 3,
  make: (_, i) => ({ at: [0, 0, 0], colour: ['#ffffff', '#cfeaff', '#ffd9a0'][i] ?? '#fff', size: [0.7, 1.6, 3.2][i] ?? 1, strength: [2.5, 0.8, 0.3][i] ?? 1 }),
  move: 'vec3 move(vec3 p) { float f = poked < 60.0 ? exp(-poked * 0.9) * smoothstep(0.0, 0.12, poked) : 0.0; grow = 0.12 + f * 2.4; vTint.a *= 0.35 + f; return p; }',
});

/** A thin ring, facing us: how large the Sun would be here. */
const SUN_SIZE = card({
  size: 1,
  paint: 'vec4 paint(vec2 p) { float r = length(p), a = atan(p.y, p.x); return vec4(vec3(0.91, 0.85, 0.65), exp(-pow((r - 0.9) * 210.0, 2.0)) * 0.6 * step(0.35, fract(a * 11.4592))); }',
});

const scenes: Scenes = {
  cradle: { Thing: together(CLOUD, BABIES), radius: 1, room: 0.94 },
  colours: {
    Thing: star({
      radius: 0.8,
      colours: ['#7a1c02', '#ffb24a', '#fff6d8'],
      glow: ['#ffcf8a', '#fff1de'],
      activity: 0.3,
      reach: 3,
      byDial: (dial, look) => {
        // From a cool star of 3,000 °C over one like the Sun to a hot one of 30,000 °C.
        const cool = Math.max(0, 1 - dial * 2);
        const hot = Math.max(0, dial * 2 - 1);
        look.colours[0].set('#7a1c02').lerp(look.dark.set('#4a0600'), cool).lerp(look.dark.set('#2f7fc4'), hot);
        look.colours[1].set('#ffb24a').lerp(look.dark.set('#e8380c'), cool).lerp(look.dark.set('#a4d2ff'), hot);
        look.colours[2].set('#fff6d8').lerp(look.dark.set('#ff9a50'), cool).lerp(look.dark.set('#ffffff'), hot);
        look.glow[0].set('#ffcf8a').lerp(look.dark.set('#ff5a2a'), cool).lerp(look.dark.set('#8cc8f4'), hot);
        look.glow[1].set('#fff1de').lerp(look.dark.set('#ff9a70'), cool).lerp(look.dark.set('#c4e4f8'), hot);
        return 0.62 + dial * 0.62;
      },
    }),
    radius: 1, room: 0.95,
  },
  dwarf: {
    // Three tenths of the Sun. The ring is as wide as the Sun would be.
    Thing: together(
      star({ radius: 0.27, colours: ['#3d0400', '#e33a12', '#ffb070'], glow: ['#ff5a30', '#ff9a78'], bubbles: 1.8, activity: 1, reach: 3.4, spin: 0.5 }),
      SUN_SIZE,
    ),
    radius: 1, room: 0.95,
  },
  giant: {
    Thing: star({
      radius: 1, colours: ['#6a1000', '#ff7226', '#ffd890'], glow: ['#ff8a48', '#ffc79a'], bubbles: 4.2, activity: 0.35, reach: 2.1, spin: 0.06,
      byDial: (dial, look) => {
        look.colours[1].set('#ffa23c').lerp(look.dark.set('#f2481a'), dial);
        look.colours[2].set('#fff0b8').lerp(look.dark.set('#ffb878'), dial);
        return 0.16 + 0.9 * dial ** 1.6;
      },
    }),
    radius: 1, room: 0.95,
  },
  nova: { Thing: together(BLAST, FLASH), radius: 1, room: 0.92 },
  neutron: { Thing: Pulsar, radius: 1, room: 0.72 },
};

export default scenes;
