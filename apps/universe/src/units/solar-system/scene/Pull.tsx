'use client';

import { DoubleSide } from 'three';
import { star, threads, together, useMap, useShader } from '@stage/things';
import type { ThingProps } from '@stage';
import type { PlanetId } from '../contract';
import { daysToFall, PLANETS } from '../src/planets';

/** From NASA's Planetary Fact Sheet, in units of 10^24 kg. */
const MASS: Record<PlanetId, number> = { mercury: 0.33, venus: 4.87, earth: 5.97, mars: 0.642, jupiter: 1898, saturn: 568, uranus: 86.8, neptune: 102 };
const [LONGEST_YEAR, WIDEST, HEAVIEST] = [59_800, 142_984, 1898];

/** Seen from above, in radii of the picture. All three are squeezed, or one would see nothing but the Sun: how far out, how wide and how strong. */
const OUT = PLANETS.map(({ yearDays }) => 0.98 * (yearDays / LONGEST_YEAR) ** ((2 / 3) * 0.42));
const WIDE = PLANETS.map(({ diameterKm }) => 0.05 * (diameterKm / WIDEST) ** 0.42);
const PULL = PLANETS.map(({ id }) => 0.07 * (MASS[id] / HEAVIEST) ** 0.36);
const BEGINS = [0.6, 2.9, 5.2, 1.5, 3.75, 0.25, 2.2, 5.0];
const SUN = 0.062;

const list = (values: readonly number[]) => `float[${values.length}](${values.map((value) => value.toFixed(5)).join(', ')})`;

/** Seconds after a press until the planets go round again. The stop's toy lasts as long. */
const PAUSE = 8.5;

/**
 * Where everything is, how hard it pulls and how deep the ground lies below it. The ground is a map of the pull:
 * the steeper it is, the harder the pull, and a line runs straight downhill.
 */
const SKY = /* glsl */ `
  const int MANY = ${PLANETS.length};
  const float OUT[MANY] = ${list(OUT)};
  const float WIDE[MANY] = ${list(WIDE)};
  const float PULL[MANY] = ${list(PULL)};
  const float BEGINS[MANY] = ${list(BEGINS)};
  const float PACE = 0.15, FALL = ${daysToFall(Math.PI * 2).toFixed(5)};
  /** Seconds for a planet to fall into the Sun, in step with the seconds it takes here to go around. */
  float falls(int i) { return FALL * pow(OUT[i], 1.5) / PACE; }
  bool stopped() { return poked < ${PAUSE.toFixed(1)}; }
  /** From 0 to 1: how much of a planet is there. In the Sun there is nothing left of it. */
  float there(int i) {
    return stopped() ? 1.0 - smoothstep(0.93, 0.995, poked / falls(i)) : smoothstep(${PAUSE.toFixed(1)}, ${(PAUSE + 1.6).toFixed(1)}, poked);
  }
  float turned(int i, float when) { return BEGINS[i] + when * PACE / pow(OUT[i], 1.5); }
  vec2 placeOf(int i) {
    // A planet that stands still falls slowly first, and then faster and faster.
    float a = turned(i, stopped() ? time - poked : time), part = min(poked / falls(i), 1.0);
    return vec2(cos(a), -sin(a)) * OUT[i] * (stopped() ? pow(1.0 - part * part, 0.6667) : 1.0);
  }
  /** But for the planet with the number \`but\`, which doesn't stand in its own hollow. */
  float ground(vec2 p, int but) {
    float deep = 1.0 / sqrt(dot(p, p) + 0.022);
    for (int i = 0; i < MANY; i++) if (i != but) { vec2 d = placeOf(i) - p; deep += there(i) * PULL[i] * 0.55 / sqrt(dot(d, d) + 0.0016); }
    return 0.12 - 0.075 * deep;
  }
`;

/** From the edge inwards. Every second one ends early and every fourth one a little later, so that they don't run together around the Sun. */
const INWARDS = 56;
/** How many lead to each planet from nearby. */
const AROUND = [5, 6, 6, 5, 16, 14, 10, 10];
const STEPS = 60;
/** For each of those: which planet it leads to, and from which side. */
const ENDS = AROUND.flatMap((many, planet) => Array.from({ length: many }, (_, i) => [planet, (i / many) * Math.PI * 2] as const));

/** Each line runs the way a thing falls that is let go there, and light runs along it. */
const Falling = threads({
  count: INWARDS + ENDS.length, points: STEPS, width: 0.0048, strength: 1.6, colour: '#94d2bd', seed: 11,
  helpers: `${SKY}
    const float PLANET[${ENDS.length}] = ${list(ENDS.map(([planet]) => planet))};
    const float SIDE[${ENDS.length}] = ${list(ENDS.map(([, side]) => side))};`,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      int own = int(id + 0.5) - ${INWARDS};
      bool inwards = own < 0;
      vec2 at[MANY]; float pull[MANY];
      for (int i = 0; i < MANY; i++) { at[i] = placeOf(i); pull[i] = PULL[i] * there(i); }
      float a = id * ${((Math.PI * 2) / INWARDS).toFixed(6)}, shown = 1.0, stride = 0.0185;
      vec2 p = vec2(cos(a), sin(a)) * (1.08 - 0.05 * luck.x);
      if (!inwards) {
        // These are drawn from the planet outwards, against the pull.
        int i = int(PLANET[own] + 0.5);
        a = SIDE[own];
        p = at[i] + vec2(cos(a), sin(a)) * WIDE[i] * 1.02;
        stride = -0.0034 * (0.5 + 11.0 * sqrt(PULL[i])) / 2.2; shown = there(i);
      }
      float left = s * ${STEPS}.0, mine = 0.0;
      for (int k = 0; k < ${STEPS}; k++) {
        float go = min(left, 1.0);
        if (go <= 0.0) break;
        left -= 1.0;
        vec2 sun = -p / pow(dot(p, p), 1.5), sum = sun;
        bool arrived = length(p) < ${(SUN * 1.1).toFixed(4)};
        for (int i = 0; i < MANY; i++) {
          vec2 d = at[i] - p; float q = dot(d, d);
          if (inwards && pull[i] > 0.0 && q < WIDE[i] * WIDE[i]) arrived = true;
          sum += d * pull[i] / pow(q + 0.00002, 1.5);
        }
        if (arrived) { shown = 0.0; break; }
        float whole = length(sum);
        mine = length(sum - sun) / (length(sum - sun) + length(sun));
        // Where two pulls cancel out, a line can go either way, and the next moment it does. There it fades, so nobody sees it jump.
        shown *= smoothstep(0.02, 0.30, whole / length(sun));
        p += sum / whole * go * stride;
      }
      // Orange where a planet pulls harder than the Sun.
      vTint.rgb = mix(vTint.rgb, vec3(1.0, 0.55, 0.20), smoothstep(0.4, 0.6, mine));
      float r = length(p), few = mod(id, 2.0) > 0.5 ? smoothstep(0.34, 0.52, r) : mod(id, 4.0) > 1.5 ? smoothstep(0.17, 0.27, r) : 1.0;
      float edge = inwards ? smoothstep(0.0, 0.14, s) * few : smoothstep(1.0, 0.25, s);
      float along = inwards ? s * 1.3 : -s * 0.9, light = fract(along - time * (0.10 + 0.05 * luck.y) + luck.z);
      vTint.a = shown * edge * (0.26 + 0.74 * pow(light, 6.0) * smoothstep(1.0, 0.95, light));
      wide = 0.75 + 0.9 * pow(light, 6.0) * smoothstep(1.0, 0.95, light);
      return vec3(p.x, ground(p, -1), p.y);
    }`,
});

/** The path of each planet, brighter where it has just been. */
const Ways = threads({
  count: PLANETS.length, points: 260, width: 0.0042, strength: 1.3, colour: '#e9d8a6',
  helpers: SKY,
  path: /* glsl */ `
    vec3 path(float s, float id) {
      int i = int(id + 0.5);
      float a = turned(i, stopped() ? time - poked : time) - (1.0 - s) * 6.2832;
      vTint.a = 0.07 + 0.6 * pow(s, 5.0) * there(i) * (stopped() ? max(0.0, 1.0 - poked) : 1.0);
      vec2 p = vec2(cos(a), -sin(a)) * OUT[i];
      return vec3(p.x, 0.12 - 0.075 / sqrt(OUT[i] * OUT[i] + 0.022), p.y);
    }`,
});

/** A planet with its real face. Its light comes from the Sun in the middle. */
function World({ index, id, controls, current }: ThingProps & { index: number; id: PlanetId }) {
  const map = useMap(id);
  const rings = useMap(id === 'saturn' ? 'rings' : id);
  const live = (uniforms: Record<string, { value: unknown }>) => {
    uniforms['time']!.value = controls.current.time;
    uniforms['poked']!.value = current ? controls.current.poked : 1e6;
  };
  const vertex = (round: boolean) => /* glsl */ `
    uniform float time, poked; varying vec3 vOut, vSun; varying vec2 vPlace; varying float vThere;
    ${SKY}
    void main() {
      vec2 p = placeOf(${index});
      vec3 middle = vec3(p.x, ground(p, ${index}) + WIDE[${index}] * 0.15, p.y);
      vThere = there(${index});
      vPlace = ${round ? 'uv' : 'position.xy'};
      vOut = ${round ? 'normalize(position)' : 'vec3(0.0, 1.0, 0.0)'};
      vSun = normalize(vec3(0.0, -0.1, 0.0) - middle);
      vec3 own = ${round ? 'position' : 'vec3(position.x, position.x * 0.35, position.y)'} * (0.4 + 0.6 * vThere);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(middle + own, 1.0);
    }`;
  const ball = useShader(
    {
      vertexShader: vertex(true),
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform float time; varying vec3 vOut, vSun; varying vec2 vPlace; varying float vThere;
        void main() {
          float day = dot(normalize(vOut), vSun);
          vec3 colour = texture2D(map, vPlace + vec2(time * 0.02, 0.0)).rgb;
          gl_FragColor = vec4(colour * (0.16 + 1.35 * smoothstep(-0.25, 0.8, day)), vThere);
          #include <colorspace_fragment>
        }`,
    },
    { map, time: 0, poked: 1e6 }, live, { transparent: true },
  );
  const disc = useShader(
    {
      vertexShader: vertex(false),
      fragmentShader: /* glsl */ `
        uniform sampler2D map; varying vec2 vPlace; varying float vThere;
        void main() {
          float place = (length(vPlace) / ${WIDE[index]!.toFixed(5)} - 1.163) / 1.107;
          vec4 ring = texture2D(map, vec2(clamp(place, 0.01, 0.99), 0.5));
          gl_FragColor = vec4(ring.rgb * 1.1, ring.a * vThere);
          #include <colorspace_fragment>
        }`,
    },
    { map: rings, time: 0, poked: 1e6 }, live, { transparent: true, side: DoubleSide, depthWrite: false },
  );
  const wide = WIDE[index]!;
  return (
    <>
      <mesh material={ball} frustumCulled={false}><sphereGeometry args={[wide, 40, 28]} /></mesh>
      {id === 'saturn' && <mesh material={disc} frustumCulled={false}><ringGeometry args={[wide * 1.163, wide * 2.27, 90, 1]} /></mesh>}
    </>
  );
}

const Worlds = (props: ThingProps) => PLANETS.map(({ id }, index) => <World key={id} index={index} id={id} {...props} />);

const Sun = star({ radius: SUN, colours: ['#7a1c02', '#ff9a24', '#fff0b0'], glow: ['#ffb866', '#fff1de'], reach: 3.4, at: [0, 0.12 - 0.075 / Math.sqrt(0.022) + SUN * 0.4, 0] });

/** The Sun and its planets from above, and lines that show which way each place is pulled. */
export const Pull = together(Falling, Ways, Worlds, Sun);
