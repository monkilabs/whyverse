import type { Scenes, Vec3 } from '@stage';
import { card, galaxy, inBall, specks, spiralStar, threads, together, volume } from '@stage/things';
import { Meeting } from './scene/Meeting';

const MILKY = galaxy({ arms: 4, twist: 2.9, spin: 0.3 });
/** We are here: halfway out, in a small arm. Rings that a press sets off. */
const HERE = threads({
  count: 5, points: 90, width: 0.006, strength: 2.4, spin: 0.3, colour: '#ee9b00',
  path: /* glsl */ `
    vec3 path(float s, float id) {
      float on = clamp(poked * 3.0, 0.0, 1.0) * clamp(9.0 - poked, 0.0, 1.0), a = s * 6.2832;
      vec3 at = vec3(0.42, 0.0, 0.27);
      // A mast that shows the place, and rings that run away from it.
      if (id < 1.0) { vTint.a = on * 0.9; return at + vec3(0.0, s * 0.3 * on, 0.0); }
      float r = id < 2.0 ? 0.018 : fract(time * 0.35 + id * 0.3333) * 0.22;
      vTint.a = on * (id < 2.0 ? 1.0 : 1.0 - r / 0.22);
      return at + vec3(cos(a) * r, 0.002, sin(a) * r);
    }`,
});

/** Every star knows three places: in a ball, in a whirl, and somewhere in a mess. The dial moves them. */
const MORPH = specks({
  count: 46_000, spin: 0.35, noise: true,
  make: (random, i) => {
    const star = spiralStar(random, i, 2, 3.3);
    return { ...star, size: star.size * 0.5, strength: 0.7 };
  },
  move: /* glsl */ `
    float luck(float n) { return fract(sin(n * 91.7 + seed * 517.3) * 43758.5); }
    vec3 move(vec3 p) {
      float ball = smoothstep(0.42, 0.04, dial), mess = smoothstep(0.58, 0.96, dial);
      float up = luck(1.0) * 2.0 - 1.0, a = luck(2.0) * 6.2832, r = pow(luck(3.0), 1.7) * 0.92;
      vec3 egg = vec3(cos(a) * sqrt(1.0 - up * up), up * 0.72, sin(a) * sqrt(1.0 - up * up)) * r;
      vec3 q = p * vec3(1.0, 9.0, 1.0);
      vTint.a *= mix(1.0, 0.42, smoothstep(0.25, 0.0, abs(dial - 0.5)));
      vec3 torn = q + (vec3(noise(q * 2.2), noise(q * 2.2 + 9.0), noise(q * 2.2 + 21.0)) - 0.5) * vec3(1.1, 0.7, 1.1) + vec3(0.12, 0.0, -0.1) * noise(q * 5.0);
      torn = mix(torn, torn * 0.55 + vec3(0.3, 0.1, 0.1), step(0.72, luck(4.0)));
      vTint.rgb = mix(vTint.rgb, vec3(1.0, 0.66, 0.34) * (0.6 + 0.6 * luck(5.0)), ball);
      vTint.rgb = mix(vTint.rgb, mix(vec3(0.4, 0.62, 1.0), vec3(1.0, 0.35, 0.6), step(0.86, luck(6.0))), mess * 0.8);
      return mix(mix(p, egg, ball), torn, mess);
    }`,
});

/** What the stars are too many and too small to be drawn one by one: the glow of a ball of old ones, and the clouds of a torn galaxy. */
const BALL = volume({
  radius: 1, steps: 34,
  look: 'vec4 look(vec3 p) { float on = smoothstep(0.42, 0.04, dial); p.y /= 0.74; float r = length(p); return vec4(mix(vec3(1.0, 0.56, 0.26), vec3(1.0, 0.86, 0.64), exp(-r * 5.0)) * (exp(-r * 6.5) * 2.2 + exp(-r * 22.0) * 9.0) * on * smoothstep(1.0, 0.5, r), 0.0); }',
});
const TORN = volume({
  radius: 1, steps: 44, spin: 0.35,
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float on = smoothstep(0.58, 0.96, dial); if (on < 0.01) return vec4(0.0);
      vec3 q = (p - vec3(0.12, 0.02, 0.0)) * vec3(1.0, 2.1, 1.15);
      vec4 w = soft(q * 0.32 + 0.2), a = soft(q * 0.5 + w.xyz * 0.5), b = fine(q * 0.7 + a.xyz * 0.25);
      float r = length(q + (w.xyz - 0.5) * 0.9), body = smoothstep(0.95, 0.15, r);
      vec3 blue = vec3(0.28, 0.55, 0.72) * pow(a.r * 0.6 + b.g * 0.5, 4.0) * 4.2;
      vec3 pink = vec3(1.0, 0.30, 0.26) * pow(max(b.r * a.b * fine(q * 1.7).g * 4.2 - 0.62, 0.0), 1.5) * 16.0;
      float dark = smoothstep(0.52, 0.72, a.g * 0.5 + b.b * 0.5) * body;
      return vec4((blue + pink + vec3(0.9, 0.62, 0.36) * exp(-r * 5.0) * 0.8) * body * on, dark * 5.0 * on);
    }`,
});
const WHIRL = galaxy({ arms: 2, twist: 3.3, stars: 1, spin: 0.35, shown: '(smoothstep(0.04, 0.42, dial) * smoothstep(0.96, 0.58, dial))' });

/** A long look into the dark: the longer, the more galaxies. Each is a small smudge with its own shape and tilt. */
const DEEP = card({
  size: 2.1, solid: true,
  paint: /* glsl */ `
    float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    vec3 layer(vec2 p, float size_, float seed_, float shown) {
      vec2 cell = floor(p * size_), f = fract(p * size_);
      vec3 sum = vec3(0.0);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 c = cell + vec2(float(x), float(y));
        float luck = h2(c + seed_);
        if (luck > shown) continue;
        vec2 at = f - vec2(float(x), float(y)) - vec2(h2(c + seed_ + 3.1), h2(c + seed_ + 7.7));
        float a = h2(c + seed_ + 11.0) * 6.2832;
        at = mat2(cos(a), -sin(a), sin(a), cos(a)) * at;
        float flat_ = mix(0.22, 1.0, h2(c + seed_ + 17.0));
        at.y /= flat_;
        float r = length(at) / (0.1 + 0.34 * pow(h2(c + seed_ + 23.0), 3.0));
        float round_ = step(0.5, h2(c + seed_ + 29.0)), whirl = atan(at.y, at.x) * 2.0 + log(r + 0.05) * 5.0;
        float arms = 1.0 + round_ * smoothstep(0.1, 0.4, r) * (0.75 * sin(whirl) + 0.5 * (noise(vec3(at * 14.0 / (r + 0.3), luck * 90.0)) - 0.5) - 0.35 * pow(0.5 + 0.5 * sin(whirl + 1.1), 6.0));
        vec3 tone = mix(vec3(1.0, 0.70, 0.40), vec3(0.50, 0.78, 0.92), h2(c + seed_ + 31.0));
        tone = mix(tone, vec3(1.0, 0.35, 0.22), step(0.85, h2(c + seed_ + 37.0)));
        sum += (tone * exp(-r * r * 3.4) * arms + vec3(1.0, 0.92, 0.8) * exp(-r * r * 26.0)) * smoothstep(shown, shown - 0.12, luck);
      }
      return sum;
    }
    vec4 paint(vec2 p) {
      p *= 1.25; p = mat2(cos(turn * 0.4), -sin(turn * 0.4), sin(turn * 0.4), cos(turn * 0.4)) * p;
      float long_ = dial;
      vec3 light = layer(p, 3.4, 1.0, 0.2 + long_ * 0.35) * (0.5 + long_ * 0.6);
      light += layer(p + 4.0, 7.0, 40.0, long_ * 0.8) * (0.25 + long_ * 0.6);
      light += layer(p + 9.0, 15.0, 80.0, long_ * long_ * 1.0) * long_ * 0.7;
      light += layer(p + 13.0, 31.0, 120.0, long_ * long_ * long_) * long_ * long_ * 0.6;
      float edge = smoothstep(1.0, 0.55, length(p * vec2(1.0, 1.08)));
      return vec4(light, edge * clamp(max(light.r, light.b) * 1.6, 0.0, 1.0));
    }`,
});

/** Small red dots in the young universe, as the Webb telescope shows them: its mirror gives every point six long rays. */
const DOTS = card({
  size: 1.5, solid: true,
  paint: /* glsl */ `
    float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
    vec3 point(vec2 p, float size_, vec3 tone, float rays) {
      float r = length(p) / size_;
      if (r > 14.0) return vec3(0.0);
      vec3 sum = vec3(1.0, 0.86, 0.72) * exp(-r * r * 9.0) * 1.8 + tone * (exp(-r * 2.6) * 1.1 + 0.05 / (1.0 + r * r));
      for (int i = 0; i < 4; i++) {
        float a = i < 3 ? float(i) * 1.0472 + 1.5708 : 0.0, far_ = i < 3 ? 1.0 : 0.35;
        vec2 w = vec2(cos(a), sin(a)); float across = abs(p.x * w.y - p.y * w.x) / size_, along = abs(dot(p, w)) / size_;
        sum += tone * exp(-across * across * 60.0) * exp(-along / (1.9 * far_ + 0.2)) * (0.75 + 0.25 * cos(along * 9.0)) * rays * far_;
      }
      return sum * smoothstep(14.0, 8.0, r);
    }
    vec4 paint(vec2 p) {
      vec3 sum = vec3(0.0); p *= 1.5;
      for (int i = 0; i < 34; i++) {
        float k = float(i), a = k * 2.39996, out_ = i == 0 ? 0.0 : 0.34 + 0.95 * sqrt(k / 34.0);
        vec2 at = vec2(cos(a), sin(a) * 0.86) * out_ + 0.05 * vec2(h1(k) - 0.5, h1(k + 40.0) - 0.5) * step(0.5, k);
        // Most are red dots, some are ordinary galaxies near and far.
        bool red = i % 4 != 1;
        float swell = i == 0 ? 0.6 * sin(clamp(poked / 1.4, 0.0, 1.0) * 3.1416) : 0.0;
        float size_ = i == 0 ? 0.125 : 0.018 + 0.036 * h1(k + 9.0);
        vec2 q = p - at;
        if (red) sum += point(q, size_ * (1.0 + 0.05 * sin(time * 1.4 + k) + swell), mix(vec3(1.0, 0.12, 0.03), vec3(1.0, 0.30, 0.10), h1(k + 5.0)), 0.55) * (i == 0 && poked < 11.0 ? 1.0 - 0.85 * smoothstep(0.2, 1.2, poked) * smoothstep(11.0, 10.0, poked) : 1.0);
        else { float t = h1(k + 3.0) * 6.28; q = mat2(cos(t), -sin(t), sin(t), cos(t)) * q; q.y *= 2.4; float r = length(q) / size_; sum += mix(vec3(0.45, 0.75, 0.85), vec3(1.0, 0.72, 0.42), h1(k + 8.0)) * (exp(-r * 2.0) * 0.7 + exp(-r * r * 12.0)); }
      }
      return vec4(sum, clamp(max(sum.r, max(sum.g, sum.b)), 0.0, 1.0) * smoothstep(1.5, 1.1, length(p)));
    }`,
});
/** The three guesses, one after the other: a black hole in a cocoon of gas, a glowing ball around one, a swarm of young stars. */
const PHASES = /* glsl */ `
  float phase_(float n) { float t = poked > 11.0 ? -9.0 : poked / 3.4; return smoothstep(n + 0.08, n + 0.3, t) * smoothstep(n + 1.08, n + 0.92, t); }
`;
const GUESSES = volume({
  radius: 0.62, steps: 48, spin: 2,
  look: /* glsl */ `
    ${PHASES}
    vec4 look(vec3 p) {
      float r = length(p), one = phase_(0.0), two = phase_(1.0);
      if (one + two < 0.01) return vec4(0.0);
      vec4 n = soft(p * 0.45 + time * 0.008), m = fine(p * 0.8 + n.xyz * 0.35);
      float strand = pow(1.0 - abs(n.r * 0.5 + m.g * 0.5 - 0.5) * 2.0, 9.0);
      // The cocoon: torn clouds, and a bright disk in the gap.
      float cloud = smoothstep(0.95, 0.75, r) * smoothstep(0.30, 0.52, r) * (0.02 + pow(strand, 1.6) * 0.6);
      float disk = exp(-pow((p.y + p.z * 0.25) * 30.0, 2.0)) * (0.35 + m.b * 1.4) * smoothstep(0.11, 0.16, r) * smoothstep(0.5, 0.2, r);
      vec3 a = vec3(0.95, 0.22, 0.05) * cloud * 2.4 + vec3(1.0, 0.66, 0.30) * disk * 9.0;
      // The ball: a skin like that of a star, but a thousand times larger.
      float skin = smoothstep(0.66, 0.60, r) * smoothstep(0.50, 0.60, r);
      vec3 b = mix(vec3(0.85, 0.12, 0.02), vec3(1.0, 0.50, 0.18), smoothstep(0.35, 0.7, m.r)) * skin * (0.5 + 1.6 * strand) * 8.0;
      return vec4(a * one + b * two, (cloud * 5.0 + step(r, 0.10) * 60.0) * one + smoothstep(0.62, 0.55, r) * 26.0 * two);
    }`,
});
const SWARM = specks({
  count: 700,
  make: (random) => { const [x, y, z] = inBall(random, 0.6); return { at: [x * 0.5, y * 0.4, z * 0.5] as Vec3, colour: random() < 0.6 ? '#bfe4f0' : '#ffcf96', size: 0.012 + random() ** 6 * 0.05, strength: 1.6 }; },
  spin: 2, move: `${PHASES} vec3 move(vec3 p) { vTint.a *= phase_(2.0) * (0.8 + 0.2 * sin(time * 3.0 + seed * 60.0)); return p; }`,
});

const scenes: Scenes = {
  milky: { Thing: together(MILKY, HERE), radius: 1, room: 0.8, middle: [0, -0.06], from: [0.05, 0.75, 0.8] },
  shapes: { Thing: together(BALL, WHIRL, TORN, MORPH), radius: 1, room: 0.97, middle: [0, -0.06], from: [0, 0.6, 0.85] },
  meet: { Thing: together(Meeting), radius: 1, room: 0.95, middle: [0, 0.08], from: [0, 0.3, 1] },
  deep: { Thing: DEEP, radius: 1.2, room: 1.01 },
  dots: { Thing: together(DOTS, GUESSES, SWARM), radius: 1, room: 1.12, from: [0, 0.12, 1] },
};

export default scenes;
