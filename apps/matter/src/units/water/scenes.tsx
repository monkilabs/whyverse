import type { Backdrop, Scenes, Vec3 } from '@stage';
import { bell, carved, pick, Rod, sheet, specks, threads, together, Turning } from '@stage/things';
import type { ThingProps } from '@stage';
import { Pot } from './scene/Pot';

export const backdrop: Backdrop = 'motes';

/** How deep the iceberg sits: a push sends it down, and it comes up again and swings. */
const BOB = 'float bob() { return poked < 6.0 ? -0.30 * exp(-poked * 0.75) * cos(poked * 3.1) * smoothstep(0.0, 0.25, poked) : 0.012 * sin(time * 0.9); }';
const BERG = carved({
  steps: 96, shine: 0.7,
  shape: `${BOB} float shape(vec3 p) {
    p.y -= bob();
    vec3 q = p; q.y += 0.18;
    // A wide body under the water, and a few sharp towers above.
    float body = length(q * vec3(1.0, 0.92, 1.12)) - 0.60;
    float rough = (soft(p * 0.55).x - 0.5) * 0.52 + (fine_(p * 1.3) - 0.5) * 0.18;
    float top = max(abs(p.x * 0.9 + p.z * 0.35 + 0.05) * 1.7 + p.y - 0.42, abs(p.z * 0.9 - p.x * 0.3) * 1.5 + p.y - 0.46);
    float cut = max(melt(body, 9.0, 0.1), top);
    return (cut + rough * 0.55) * 0.55;
  }`.replace('float bob()', 'float fine_(vec3 p) { return texture(grain, p).y * 0.6 + texture(grain, p * 2.3 + 0.3).z * 0.4; }\n  float bob()'),
  skin: `vec3 skin(vec3 p, vec3 n) {
    float under = smoothstep(0.02, -0.06, p.y), old = soft(p * 1.7).y;
    vec3 snow = mix(vec3(0.72, 0.88, 0.95), vec3(0.98, 1.0, 1.0), smoothstep(-0.1, 0.7, n.y)), deep = mix(vec3(0.05, 0.42, 0.52), vec3(0.20, 0.72, 0.78), old);
    return mix(snow, deep * (1.0 + p.y * 0.55), under);
  }`,
});
const SEA = sheet({
  size: 1.15, at: [0, 0, 0], sheer: true, lines: 0, colours: ['#0a4a58', '#0f6472', '#a8e4e0'], high: 0.02,
  rise: `float rise(vec2 p) {
    float r = length(p) * 1.5, wave = poked < 6.0 ? 0.05 * sin((r - poked * 0.6) * 22.0) * exp(-pow((r - poked * 0.6) * 3.2, 2.0)) * exp(-poked * 0.4) : 0.0;
    return wave + 0.006 * sin(p.x * 15.0 + time) + 0.006 * sin(p.y * 19.0 + p.x * 6.0 - time * 1.2) + 0.004 * sin(p.x * 41.0 - p.y * 33.0 + time * 1.7);
  }`,
});

/** Where the molecules stand in ordinary ice: hexagons on top of each other, with empty channels between them. */
const A = 0.235;
const LATTICE: Vec3[] = [];
for (let u = -4; u <= 4; u++) for (let v = -4; v <= 4; v++) for (let w = -1; w <= 0; w++)
  for (const [a, b, c] of [[1 / 3, 2 / 3, 0], [2 / 3, 1 / 3, 0.5], [1 / 3, 2 / 3, 0.375], [2 / 3, 1 / 3, 0.875]] as const) {
    const at: Vec3 = [(u + a - (v + b) / 2) * A, (v + b) * 0.866 * A, (w + c) * 1.63 * A];
    if (Math.max(Math.abs(at[0]), Math.abs(at[0] / 2 + at[1] * 0.866), Math.abs(at[0] / 2 - at[1] * 0.866)) < 0.72 && Math.abs(at[2]) < 0.45) LATTICE.push(at);
  }
/** Each molecule is a large ball with two small ones. All three have the same place, and the size tells which is which. */
const MOLECULES = specks({
  count: LATTICE.length * 3, solid: true, shine: 0.85, noise: true,
  make: (_, i) => ({ at: LATTICE[Math.floor(i / 3)] ?? [0, 0, 0], colour: i % 3 ? '#eef6f4' : '#d8553a', size: [0.094, 0.0601, 0.0602][i % 3] ?? 0.06 }),
  move: `
    float own_(vec3 p, float n) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7)) + n) * 43758.5453); }
    vec3 move(vec3 p) {
      float wet = smoothstep(0.24, 0.46, dial), gas = smoothstep(0.70, 0.96, dial);
      vec4 l = vec4(own_(p, 1.0), own_(p, 2.0), own_(p, 3.0), own_(p, 4.0));
      vec3 drift = vec3(noise(l.xyz * 40.0 + time * 0.35), noise(l.yzx * 40.0 + 17.0 + time * 0.35), noise(l.zxy * 40.0 + 31.0 - time * 0.35)) - 0.5;
      vec3 shake = vec3(sin(time * 9.0 + l.x * 60.0), sin(time * 8.0 + l.y * 60.0), sin(time * 10.0 + l.z * 60.0)) * 0.006 * (1.0 + dial * 3.0);
      // Water: packed a little closer, and in no order. Steam: far apart and fast.
      vec3 liquid = p * vec3(0.93, 0.90, 1.0) + drift * 0.42; liquid.y -= 0.05;
      vec3 way = normalize(l.xyz - 0.5 + 0.001);
      vec3 steam = way * (0.25 + 0.72 * fract(l.w + time * 0.09)) + drift * 0.3;
      vec3 at = mix(p, liquid, wet) + shake;
      float left_ = step(l.w, 0.72) * gas;
      at = mix(at, steam, gas); vTint.a *= 1.0 - left_;
      grow = 1.0 - left_;
      if (own.x < 0.08) {
        float second = own.x > 0.06015 ? 1.0 : -1.0, a = l.x * 6.2832 + wet * time * (l.y - 0.5) * 2.5, b = (l.z - 0.5) * 2.4 + wet * time * (l.w - 0.5) * 1.7;
        vec3 mid = vec3(cos(a) * cos(b), sin(b), sin(a) * cos(b)), side = normalize(cross(mid, vec3(0.31, 0.9, 0.2)));
        at += (mid * 0.61 + side * second * 0.79) * 0.050;
      }
      vShade = 0.6 + 0.5 * smoothstep(-0.5, 0.5, at.z);
      return at;
    }`,
});

/** Under pressure the pattern changes and the hydrogen comes loose. The large balls keep the order. */
const S = 0.27;
const CUBE: Vec3[] = [];
for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) for (const half of [0, 0.5]) { const at: Vec3 = [(x + half) * S, (y + half) * S, (z + half) * S]; if (Math.max(...at.map(Math.abs)) < 0.72) CUBE.push(at); }
const SQUEEZE = 'float squeeze() { return mix(1.12, 0.74, smoothstep(0.0, 1.0, dial)); }';
const OXYGEN = specks({
  count: CUBE.length, solid: true, shine: 0.8, noise: true, make: (_, i) => ({ at: CUBE[i] ?? [0, 0, 0], colour: '#3fa7b5', size: 0.135 }),
  move: `${SQUEEZE} vec3 move(vec3 p) {
    float hot = smoothstep(0.55, 1.0, dial);
    vTint.rgb = mix(vTint.rgb, vec3(0.95, 0.30, 0.10), hot * 0.85); vShade = 0.65 + 0.4 * smoothstep(-0.7, 0.7, p.z) + hot * 0.4;
    // In the freezer the rows are loose and shifted against each other.
    float cold = 1.0 - smoothstep(0.15, 0.55, dial);
    p.x += cold * 0.06 * sin(p.y * 11.6); p.z += cold * 0.05 * cos(p.x * 9.0);
    return p * squeeze() + (0.004 + 0.012 * hot) * vec3(sin(time * 12.0 + seed * 60.0), sin(time * 11.0 + seed * 90.0), cos(time * 13.0 + seed * 70.0));
  }`,
});
const HYDROGEN = threads({
  count: CUBE.length * 2, points: 14, width: 0.013, strength: 1.5, colour: (random) => pick(random, ['#fff2d8', '#ffd2a0', '#eafcff']),
  helpers: `${SQUEEZE} float at_(float n) { return fract(sin(n * 127.1) * 43758.5); }`,
  path: `vec3 path(float s, float id) {
    float free_ = smoothstep(0.5, 0.95, dial), t = time * (0.2 + 1.3 * free_) - (1.0 - s) * (0.02 + 0.5 * free_);
    vec3 home = (vec3(at_(id), at_(id + 0.3), at_(id + 0.7)) - 0.5) * 1.36;
    vec3 roam = vec3(noise(vec3(id * 3.1, t, 1.0)), noise(vec3(7.0, id * 3.7, t)), noise(vec3(t, 5.0, id * 2.9))) - 0.5;
    vTint.a = s * s * (0.35 + 0.6 * free_); wide = 0.7 + 0.5 * s;
    return (home + roam * (0.10 + 0.95 * free_)) * squeeze();
  }`,
});
/** The press around it. */
function Press(props: ThingProps) {
  const E = 0.98;
  const corners: Vec3[] = [[-E, -E, -E], [E, -E, -E], [E, -E, E], [-E, -E, E]].map((c) => c.map((v) => v * 0.86) as Vec3);
  return (
    <Turning {...props}>
      {corners.map((from, i) => { const to = corners[(i + 1) % 4]!; const up = (v: Vec3): Vec3 => [v[0], -v[1], v[2]]; return <group key={i}><Rod from={from} to={to} width={0.007} colour="#c39a52" /><Rod from={up(from)} to={up(to)} width={0.007} colour="#c39a52" /><Rod from={from} to={up(from)} width={0.007} colour="#c39a52" /></group>; })}
    </Turning>
  );
}

const MIST = specks({
  count: 900, noise: true,
  make: (random) => ({ at: [bell(random) * 0.2, random(), bell(random) * 0.2], colour: '#cfe9ec', size: 0.22 + random() * 0.2, strength: 0.05 }),
  move: `vec3 move(vec3 p) {
    float more_ = 0.45 + (poked < 8.0 ? smoothstep(0.0, 1.0, poked) * smoothstep(8.0, 5.0, poked) : 0.0) * 1.2;
    float t = fract(p.y + time * 0.07 * (0.6 + more_ * 0.4)); vTint.a *= smoothstep(0.0, 0.12, t) * pow(1.0 - t, 1.5) * more_; grow = 0.5 + t * 1.5;
    float bend = (noise(vec3(p.x * 3.0, t * 2.5 - time * 0.2, seed * 3.0)) - 0.5) * 0.7 * t;
    return vec3(p.x * (1.0 + t * 0.9) + bend, 0.22 + t * 0.95, p.z * (1.0 + t * 0.9));
  }`,
});

const scenes: Scenes = {
  ice: { Thing: together(BERG, SEA), radius: 1, room: 0.92, middle: [0, -0.19], from: [0.2, 0.2, 1] },
  melt: { Thing: MOLECULES, radius: 1, room: 0.86, from: [0.03, 0.02, 1] },
  boil: { Thing: together(Pot, MIST), radius: 1, room: 0.98, from: [0.2, 0.22, 1] },
  kinds: { Thing: together(Press, OXYGEN, HYDROGEN), radius: 1, room: 1.12, middle: [-0.09, -0.15], from: [0.45, 0.28, 1] },
};

export default scenes;
