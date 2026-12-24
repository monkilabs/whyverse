import type { Backdrop, Scenes } from '@stage';
import { specks, threads, together, volume } from '@stage/things';

export const backdrop: Backdrop = 'motes';

/** An atom's cloud with four lobes, two of one sign and two of the other. A press sends a wave through it. */
const CLOUD = volume({
  radius: 1.05, steps: 64, spin: 0.4, tilt: [0.32, 0, 0.62],
  look: /* glsl */ `
    vec4 look(vec3 p) {
      float r = length(p), ring = exp(-pow((r - poked * 0.5) * 7.0, 2.0)) * step(poked, 4.0);
      p *= 1.0 - ring * 0.06;
      // The real formula: 3d, in the plane of x and y.
      float wave = p.x * p.y * exp(-r * 4.6) * 52.0, likely = wave * wave;
      vec4 n = soft(p * 0.6 + vec3(0.0, time * 0.012, 0.0)), m = fine(p * 0.85 + n.xyz * 0.3 - time * 0.006);
      float grainy = 0.12 + 1.55 * smoothstep(0.28, 0.75, n.r * 0.4 + m.g * 0.6);
      float here = likely * grainy * smoothstep(1.0, 0.8, r);
      vec3 cold = mix(vec3(0.01, 0.30, 0.34), vec3(0.55, 0.95, 0.82), smoothstep(0.05, 0.75, likely)), hot = mix(vec3(0.42, 0.10, 0.01), vec3(1.0, 0.68, 0.30), smoothstep(0.05, 0.75, likely));
      vec3 tone = wave > 0.0 ? cold : hot;
      float level = abs(fract(log2(likely + 0.002)) - 0.5);
      tone *= 1.0 + 0.8 * smoothstep(0.45, 0.5, level);
      return vec4(tone * here * 5.4 * (0.5 + likely) * (1.0 + ring * 3.0), here * 1.7);
    }`,
});
/** Ways the electron might take. None of them is the real one. */
const WAYS = threads({
  count: 170, points: 90, width: 0.0028, strength: 1.35, spin: 0.4, tilt: [0.32, 0, 0.62],
  colour: (random) => (random() < 0.5 ? '#e9d8a6' : '#94d2bd'),
  path: /* glsl */ `
    vec3 path(float s, float id) {
      // Around one lobe and through the middle to the one across.
      float a = s * 6.2832, lobe = mod(id, 2.0) * 1.5708 + 0.7854, r = 0.92 * abs(cos(a)) * (0.55 + 0.45 * luck.x);
      float side = sin(a) * cos(a) * (0.42 + 0.5 * luck.y), b = luck.z * 6.2832;
      vec3 way = vec3(cos(lobe), sin(lobe), 0.0) * sign(cos(a)), u = vec3(-sin(lobe), cos(lobe), 0.0);
      float ring = exp(-pow((r - poked * 0.5) * 7.0, 2.0)) * step(poked, 4.0);
      float run = pow(0.5 + 0.5 * cos(a - time * (0.4 + luck.w) - luck.w * 40.0), 14.0);
      vTint.a = (0.03 + 0.7 * run + ring * 0.6) * smoothstep(0.02, 0.3, r);
      return (way * r + (u * cos(b) + vec3(0.0, 0.0, 1.0) * sin(b)) * side) * (1.0 + ring * 0.08);
    }`,
});
const CORE = specks({ count: 2, make: (_, i) => ({ at: [0, 0, 0], colour: i ? '#ee7a3a' : '#fff4dc', size: i ? 0.14 : 0.04, strength: i ? 0.9 : 6 }) });

const scenes: Scenes = {
  cover: { Thing: together(CLOUD, WAYS, CORE), radius: 1, room: 0.8, from: [0.12, 0.1, 0.98] },
};

export default scenes;
