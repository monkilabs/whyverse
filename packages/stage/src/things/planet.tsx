import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, Color, DoubleSide, Euler, Vector2, Vector3, type Group, type Texture } from 'three';
import { NOISE, WORLD_VERTEX } from '../glsl';
import { LIGHT, LONGEST_STEP, useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';
import { pulse, SUNLIGHT, Turning, useMap } from './common';
import { bell, specks } from './specks';

export interface PlanetLook {
  /** A map in `public/space/maps`. Without one, `ground` paints it. */
  map?: string;
  /** How rough its surface is, for a world of rock: mountains and craters catch the light. */
  relief?: number;
  /** From 0 to 1: how much of its colour the map loses. Some maps are painted stronger than the eye would see it. */
  pale?: number;
  /** For a world of gas, from 0 to 1: how much its bands slide past each other and tear into eddies. */
  flows?: number;
  /** The Earth: seas that mirror the Sun, clouds with shadows, and cities at night. */
  home?: boolean;
  /**
   * Four colours from low to high, and how the surface looks:
   * `rough` for land, `bands` for gas, `cracks` for ice or lava. `shine` lets the lowest colour glow in the dark.
   */
  ground?: { colours: [string, string, string, string]; kind: 'rough' | 'bands' | 'cracks'; scale?: number; shine?: number };
  radius: number;
  /** Degrees its axis leans to the right. More than 90 turns it the other way round. */
  tilt?: number;
  /** Turns per minute on the screen. */
  spin?: number;
  start?: number;
  air?: { colour: string; amount: number };
  rings?: string;
  /** What a press does: it whirls, disappears in dust, stands up straight, or its rings fly apart. */
  press?: 'whirl' | 'dust' | 'upright' | 'shatter';
  at?: Vec3;
  /** Where its light comes from. */
  light?: Vec3;
  /** The dial turns its light up, from almost dark. */
  lamp?: boolean;
}

/** In a wide view the light comes more from the front. Seen from the middle of a long line, a planet at its end would turn its night side to us. */
const WIDE_LIGHT = new Vector3(-0.35, 0.3, 0.9);

/** The clouds of the Earth are a layer of their own. It is much higher than the real one, or nobody could see that it is above the ground. */
const CLOUDS = 1.022;
/** How far the wind has taken them, in the map's own measure. The shadows below go with them. */
const WIND = 'vec2(time * 0.0012, 0.0)';

/** Without motion there is no whirl to see, only where it ends: a press turns the planet on by this much, in radians. */
const TURNED_ON = 2;

/** Saturn's rings from the C ring to the edge of the A ring, in Saturn's radii. */
const RINGS = { inner: 1.163, outer: 2.27 };

const PAINT = {
  rough: 'float h = fbm(p * 2.2 + 3.0) * 0.72 + fbm(p * 6.0) * 0.3 + (fbm(p * 24.0) - 0.45) * 0.16 * near_; float bumps = fbm(p * 5.0) * 0.8 + fbm(p * 13.0) * 0.30 + fbm(p * 34.0) * 0.14 * near_;',
  bands: 'vec3 w = p * vec3(1.6, 3.0, 1.6); w += (vec3(noise(w * 2.0 + time * 0.03), 0.0, noise(w * 2.0 + 9.0)) - 0.5) * 0.9; float h = 0.5 + 0.34 * sin(p.y * 13.0 + (fbm(w) - 0.5) * 5.5) + (fbm(p * vec3(4.0, 22.0, 4.0) + (noise(w * 3.0) - 0.5) * 1.6) - 0.5) * 0.62; float bumps = 0.0;',
  cracks: 'vec3 w = p * 2.6 + (fbm(p * 3.0) - 0.5) * 1.9; float crack = pow(1.0 - abs(noise(w) * 2.0 - 1.0), 14.0) + 0.55 * pow(1.0 - abs(noise(w * 3.1 + 7.0) * 2.0 - 1.0), 16.0) + 0.3 * pow(1.0 - abs(noise(w * 8.3 + 3.0) * 2.0 - 1.0), 12.0); float h = 0.95 - crack * 0.85 - (fbm(p * 5.0) - 0.4) * 0.42 - (fbm(p * 30.0) - 0.45) * 0.2 * near_; float bumps = fbm(p * 7.0) * 0.35 + fbm(p * 20.0) * 0.12 * near_ - crack * 0.3;',
};

export function planet(look: PlanetLook) {
  const { radius, map, tilt = 0, spin = 1, start = 0, air, rings, press = 'whirl', at = [0, 0, 0], ground } = look;
  const from = look.light ? new Vector3(...look.light).normalize() : SUNLIGHT;
  // Tips the axis to the right, and a little towards us.
  const lean = new Euler(rings ? 0.26 : 0.08, 0, (-tilt * Math.PI) / 180);
  const Dust = press === 'shatter' ? ringPieces(radius) : null;

  return function Planet(props: ThingProps) {
    const { controls, current } = props;
    const centre = useMemo(() => new Vector3(props.at[0] + at[0], props.at[1] + at[1], props.at[2] + at[2]), [props.at]);
    // Every part of the planet reads this one.
    const sunlight = useMemo(() => from.clone(), []);
    const axis = useRef<Group>(null);
    const whirl = useRef<Group>(null);
    const seen = useRef<number>(undefined);
    useFrame((_, delta) => {
      const { poked, pokes, moving, wide } = controls.current;
      sunlight.copy(from).lerp(WIDE_LIGHT, wide).normalize();
      const strength = current ? pulse(poked, 0.5, 1.4, 2.4) : 0;
      if (press === 'whirl' && whirl.current) {
        if (moving) whirl.current.rotation.y += strength * Math.min(delta, LONGEST_STEP) * 5;
        else if (current && pokes !== (seen.current ?? pokes)) whirl.current.rotation.y += TURNED_ON;
      }
      seen.current = pokes;
      if (press === 'upright' && axis.current) axis.current.rotation.z = lean.z * (1 - pulse(current ? poked : 1e6, 1.6, 1.6, 2.2) ** 2);
    });
    return (
      <group position={at}>
        <group ref={axis} rotation={lean}>
          <Turning controls={controls} current={current} spin={spin} start={start} flipped={tilt > 90}>
            <group ref={whirl}>
              {map ? (
                <>
                  <Mapped look={look} map={map} centre={centre} lean={lean} sunlight={sunlight} {...props} />
                  {look.home && <Clouds look={look} sunlight={sunlight} {...props} />}
                </>
              ) : (
                ground && <Painted look={look} ground={ground} sunlight={sunlight} {...props} />
              )}
            </group>
          </Turning>
          {air && <Air radius={radius} air={air} sunlight={sunlight} dusky={look.home ?? false} />}
          {rings && <Rings name={rings} radius={radius} centre={centre} sunlight={sunlight} {...props} />}
          {Dust && <Dust {...props} />}
        </group>
      </group>
    );
  };
}

const AXIS_VERTEX = WORLD_VERTEX.replace('varying vec2 vUv;', 'varying vec2 vUv; varying vec3 vAxis;').replace('vUv = uv;', 'vUv = uv; vAxis = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));');
/** Which way on the map leads towards something far away, and how far one step of a planet's radius goes there. */
const TOWARDS = /* glsl */ `
  vec2 towards(vec3 what, vec3 up, vec3 axis) {
    vec3 east = cross(axis, up);
    float narrow = max(length(east), 0.05);
    vec3 along = what - up * dot(what, up);
    return vec2(dot(along, east / narrow) / (6.2832 * narrow), dot(along, cross(up, east / narrow)) / 3.1416);
  }`;
const LIT = /* glsl */ `
  float edge = pow(1.0 - max(dot(normal, toEye), 0.0), 3.0);
  vec3 glow = air * airAmount * edge * (smoothstep(-0.15, 0.7, day) * lamp + (1.0 - lamp) * 0.12);
  // Where day turns to night, light has come a long way through the air, and is red.
  glow += vec3(1.0, 0.36, 0.12) * airAmount * dusky * 0.22 * exp(-pow((day - 0.02) * 9.0, 2.0)) * (0.3 + edge) * lamp;
  // A storm that hides everything, for a while.
  vec3 storm = air * (0.55 + 0.5 * fbm(vLocal / radius * 4.0 + time * 0.4));
  colour = mix(colour, storm, dust * smoothstep(0.1, 0.6, fbm(vLocal / radius * 2.0 - time * 0.2) + dust * 0.6));
  gl_FragColor = vec4(colour * light + glow, 1.0);
  #include <colorspace_fragment>
`;
const COMMON = /* glsl */ `
  uniform vec3 sunlight, air; uniform float airAmount, time, dust, radius, lamp, dusky;
  varying vec3 vNormalW, vWorld, vLocal; varying vec2 vUv;
  ${NOISE}
`;
const START = /* glsl */ `
  vec3 normal = normalize(vNormalW);
  vec3 toEye = normalize(cameraPosition - vWorld);
  float day = dot(normal, sunlight);
  float light = pow(clamp(day * 1.04 + 0.03, 0.0, 1.0), 0.9) * 1.25 * lamp + 0.006;
`;

const dustOf = ({ controls, current }: ThingProps, press: PlanetLook['press']) =>
  press === 'dust' && current ? pulse(controls.current.poked, 1.2, 1.6, 3) : 0;

interface MappedProps extends ThingProps { look: PlanetLook; map: string; centre: Vector3; lean: Euler; sunlight: Vector3 }

function Mapped({ look, map: name, centre, lean, sunlight, ...props }: MappedProps) {
  const map = useMap(name);
  // The hooks always run, so a planet without rings or cities gets its own map again.
  const extra = useMap(look.home ? 'relief' : (look.rings ?? name), look.home);
  const night = useMap(look.home ? 'night' : name);
  const material = useShader(
    {
      vertexShader: AXIS_VERTEX,
      fragmentShader: /* glsl */ `
        uniform sampler2D map, extra, night; uniform float ringAmount, relief, flows, home, pale; uniform vec2 ringSize; uniform vec3 axis, centre;
        varying vec3 vAxis;
        ${COMMON}
        ${TOWARDS}
        float heightAt(vec2 at) { return home > 0.5 ? texture2D(extra, at).r : dot(texture2D(map, at).rgb, vec3(0.34)); }
        void main() {
          ${START}
          vec3 p = vLocal / radius;
          vec2 at = vUv;
          if (flows > 0.0) {
            // Each band has its own wind, and eddies form where two of them meet.
            float up = p.y * 11.0;
            at.x += sin(up) * time * 0.00045;
            vec3 q = vec3(p.x, p.y * 2.6, p.z) * 7.0;
            at += (vec2(noise(q + time * 0.02), noise(q + 31.0 - time * 0.016)) - 0.5) * vec2(0.010, 0.0032) * flows;
            vec3 q2 = vec3(p.x, p.y * 3.4, p.z) * 21.0;
            at += (vec2(noise(q2 + time * 0.03), noise(q2 + 57.0)) - 0.5) * vec2(0.0042, 0.0011) * flows;
          }
          vec3 colour = texture2D(map, at).rgb;
          colour = mix(colour, vec3(dot(colour, vec3(0.3, 0.55, 0.15))) * vec3(1.2, 0.98, 0.76), pale);
          if (flows > 0.0) colour *= 1.0 + flows * (0.16 * noise(vec3(p.x, p.y * 9.0, p.z) * 13.0 + time * 0.03) - 0.08);
          float wet = 0.0;
          if (relief > 0.0) {
            vec3 north = normalize(vAxis - normal * dot(vAxis, normal)), east = cross(vAxis, normal);
            vec2 d = vec2(1.0 / 1600.0, 1.0 / 800.0);
            float along = heightAt(at + vec2(d.x, 0.0)) - heightAt(at - vec2(d.x, 0.0)), up = heightAt(at + vec2(0.0, d.y)) - heightAt(at - vec2(0.0, d.y));
            // Finer than the map can be: small craters and stones.
            float fine = fbm(p * 46.0), finer = noise(p * 210.0);
            if (home < 0.5) colour *= 0.80 + 0.36 * fine + 0.10 * finer;
            float seen_ = smoothstep(0.02, 0.4, dot(normal, toEye));
            normal = normalize(normal - seen_ * relief * (east * along + north * up) * (home > 0.5 ? 1.6 : 1.0) - seen_ * (home > 0.5 ? 0.0 : relief) * 0.045 * vec3(dFdx(fine), dFdy(fine), 0.0) * 6.0);
            day = dot(normal, sunlight);
            light = pow(clamp(day * 1.04 + 0.03, 0.0, 1.0), 0.9) * 1.25 * lamp + 0.006;
          }
          vec3 more = vec3(0.0);
          if (home > 0.5) {
            vec3 up_ = normalize(vNormalW);
            wet = smoothstep(0.62, 0.30, texture2D(extra, at).g);
            float sunny = dot(up_, sunlight);
            // From here towards the Sun: a cloud on that way throws its shadow on this spot. The lower the Sun, the longer the shadow.
            float shade = smoothstep(0.16, 0.72, texture2D(extra, at - ${WIND} + towards(sunlight, up_, vAxis) * ${(CLOUDS - 1).toFixed(3)} / max(sunny, 0.22)).b);
            colour *= 1.0 - 0.72 * shade;
            light = mix(light, pow(clamp(sunny * 1.04 + 0.03, 0.0, 1.0), 0.9) * 1.25, wet);
            vec3 half_ = normalize(sunlight + toEye);
            more += vec3(1.0, 0.86, 0.66) * pow(max(dot(normalize(vNormalW), half_), 0.0), 120.0) * wet * (1.0 - shade) * 0.9;
            more += vec3(1.0, 0.66, 0.30) * pow(texture2D(night, at).r, 1.4) * smoothstep(0.10, -0.14, sunny) * 2.2;
          }
          // Walk from here towards the Sun. If that crosses the rings, they shade this spot.
          if (ringAmount > 0.0) {
            float along = dot(centre - vWorld, axis) / dot(sunlight, axis);
            float place = (length(vWorld + sunlight * along - centre) / radius - ringSize.x) / (ringSize.y - ringSize.x);
            if (along > 0.0 && place > 0.0 && place < 1.0) light *= 1.0 - texture2D(extra, vec2(place, 0.5)).a * 0.8;
          }
          ${LIT.replace('colour * light + glow', 'colour * light + glow + more')}
        }`,
    },
    {
      map, extra, night, ringAmount: look.rings ? 1 : 0, ringSize: new Vector2(RINGS.inner, RINGS.outer), relief: look.relief ?? 0, flows: look.flows ?? 0, home: look.home ? 1 : 0, pale: look.pale ?? 0,
      axis: new Vector3(0, 1, 0).applyEuler(lean), centre, radius: look.radius, sunlight, time: 0, dust: 0, lamp: 1, dusky: look.home ? 1 : 0,
      air: new Color(look.air?.colour ?? '#000'), airAmount: look.air?.amount ?? 0,
    },
    (uniforms) => {
      uniforms['time']!.value = props.controls.current.time;
      uniforms['dust']!.value = dustOf(props, look.press);
      if (look.lamp) uniforms['lamp']!.value = props.controls.current.dial ** 2;
    },
  );
  return (
    <mesh material={material}>
      <sphereGeometry args={[look.radius, 160, 96]} />
    </mesh>
  );
}

function Painted({ look, ground, sunlight, ...props }: ThingProps & { look: PlanetLook; ground: NonNullable<PlanetLook['ground']>; sunlight: Vector3 }) {
  const material = useShader(
    {
      vertexShader: WORLD_VERTEX,
      fragmentShader: /* glsl */ `
        uniform vec3 c0, c1, c2, c3; uniform float scale, shine;
        ${COMMON}
        void main() {
          ${START}
          vec3 p = vLocal / radius * scale;
          // What is finer than the screen can show would only flicker.
          float near_ = 1.0 - smoothstep(0.012, 0.04, length(fwidth(p)));
          ${PAINT[ground.kind]}
          // Slopes catch the light. How steep they are is read from the neighbouring points of the screen.
          vec3 sx = dFdx(vWorld), sy = dFdy(vWorld);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1);
          normal = normalize(abs(det) * normal - sign(det) * (dFdx(bumps) * r1 + dFdy(bumps) * r2) * radius * 0.05);
          day = dot(normal, sunlight);
          light = pow(clamp(day * 1.04 + 0.03, 0.0, 1.0), 0.9) * 1.25 * lamp + 0.006;
          vec3 colour = mix(c0, c1, smoothstep(0.18, 0.42, h));
          colour = mix(colour, c2, smoothstep(0.45, 0.66, h));
          colour = mix(colour, c3, smoothstep(0.7, 0.95, h));
          vec3 own = c0 * shine * (1.0 - smoothstep(0.08, 0.45, h)) * pow(fbm(p * vec3(5.0, 13.0, 5.0) + time * 0.03) * 1.7, 3.0) * (0.8 + 0.3 * sin(time * 0.7 + p.x * 3.0));
          ${LIT.replace('colour * light', 'colour * light + own')}
        }`,
    },
    {
      c0: ground.colours[0], c1: ground.colours[1], c2: ground.colours[2], c3: ground.colours[3], scale: ground.scale ?? 1, shine: ground.shine ?? 0,
      radius: look.radius, sunlight, time: 0, dust: 0, lamp: 1, dusky: look.home ? 1 : 0, air: new Color(look.air?.colour ?? '#000'), airAmount: look.air?.amount ?? 0,
    },
    (uniforms) => {
      uniforms['time']!.value = props.controls.current.time;
      uniforms['dust']!.value = dustOf(props, look.press);
      if (look.lamp) uniforms['lamp']!.value = props.controls.current.dial ** 2;
    },
  );
  return (
    <mesh material={material}>
      <sphereGeometry args={[look.radius, 160, 96]} />
    </mesh>
  );
}

/** Clouds with a bright and a dark side, above the ground: they move against it, and at the planet's edge one sees them from the side. */
function Clouds({ look, sunlight, controls }: ThingProps & { look: PlanetLook; sunlight: Vector3 }) {
  const map = useMap('relief', true);
  const material = useShader(
    {
      vertexShader: AXIS_VERTEX,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform vec3 sunlight, air; uniform float time;
        varying vec3 vNormalW, vWorld, vLocal, vAxis; varying vec2 vUv;
        ${NOISE}
        ${TOWARDS}
        void main() {
          vec3 normal = normalize(vNormalW);
          float facing = dot(normal, normalize(cameraPosition - vWorld)), day = dot(normal, sunlight);
          vec2 at = vUv - ${WIND};
          // Wisps that are finer than the map. Seen from far away they would only flicker.
          vec3 p = normalize(vLocal);
          float near_ = 1.0 - smoothstep(0.004, 0.02, length(fwidth(p)));
          float here = texture2D(map, at).b;
          float thick = here + ((fbm(p * 30.0) - 0.47) * 0.62 + (fbm(p * 84.0) - 0.47) * 0.44) * near_ * smoothstep(0.03, 0.35, here);
          float cover = smoothstep(0.17, 0.66, thick);
          // A cloud that is thicker towards the Sun stands in this one's light. Where it gets thinner, the light falls on its flank.
          float before = texture2D(map, at + towards(sunlight, normal, vAxis) * 0.016).b;
          float flank = clamp((here - before) * 2.4 + (thick - here) * 0.9, -0.55, 0.35);
          float light = pow(clamp(day * 1.04 + 0.03, 0.0, 1.0), 0.9) * 1.25 * (1.0 + flank) + 0.006;
          // Low light is red.
          vec3 colour = mix(vec3(0.93, 0.95, 0.97), vec3(1.0, 0.60, 0.40), 0.6 * exp(-pow((day - 0.05) * 7.0, 2.0)));
          vec3 haze = air * pow(1.0 - max(facing, 0.0), 3.0) * smoothstep(-0.15, 0.7, day);
          gl_FragColor = vec4(colour * light + haze, cover * 0.96 * smoothstep(0.02, 0.24, facing));
          #include <colorspace_fragment>
        }`,
    },
    { map, sunlight, air: new Color(look.air?.colour ?? '#000'), time: 0 },
    (uniforms) => {
      uniforms['time']!.value = controls.current.time;
    },
    { transparent: true, depthWrite: false },
  );
  return (
    <mesh material={material}>
      <sphereGeometry args={[look.radius * CLOUDS, 160, 96]} />
    </mesh>
  );
}

/** The air outside a planet's edge: a slightly larger ball, seen from the inside. */
function Air({ radius, air, sunlight, dusky }: { radius: number; air: NonNullable<PlanetLook['air']>; sunlight: Vector3; dusky: boolean }) {
  const material = useShader(
    {
      vertexShader: WORLD_VERTEX,
      fragmentShader: /* glsl */ `
        uniform vec3 air, sunlight; uniform float airAmount, dusky;
        varying vec3 vNormalW, vWorld;
        void main() {
          vec3 normal = normalize(vNormalW);
          float depth = clamp(-dot(normal, normalize(cameraPosition - vWorld)) / 0.27, 0.0, 1.0);
          float day = smoothstep(-0.35, 0.6, dot(normal, sunlight));
          float dusk = exp(-pow((dot(normal, sunlight) + 0.12) * 5.0, 2.0));
          gl_FragColor = vec4(mix(air, vec3(1.0, 0.42, 0.18), dusk * dusky * 0.5) * 1.35, pow(depth, 2.8) * day * airAmount * 0.8);
          #include <colorspace_fragment>
        }`,
    },
    { air: air.colour, airAmount: air.amount, sunlight, dusky: dusky ? 1 : 0 },
    undefined,
    { ...LIGHT, side: BackSide },
  );
  return (
    <mesh material={material}>
      <sphereGeometry args={[radius * 1.04, 96, 64]} />
    </mesh>
  );
}

function Rings({ name, radius, centre, sunlight, controls, current }: ThingProps & { name: string; radius: number; centre: Vector3; sunlight: Vector3 }) {
  const map: Texture = useMap(name);
  const material = useShader(
    {
      vertexShader: /* glsl */ `
        varying vec3 vWorld; varying vec2 vPlace;
        void main() {
          vPlace = position.xy;
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; uniform vec3 sunlight, centre; uniform float radius, gone; uniform vec2 ringSize;
        varying vec3 vWorld; varying vec2 vPlace;
        void main() {
          float place = (length(vPlace) / radius - ringSize.x) / (ringSize.y - ringSize.x);
          vec4 ring = texture2D(map, vec2(clamp(place, 0.002, 0.998), 0.5));
          // Thousands of ringlets, finer than the map.
          float fine = sin(place * 900.0) * 0.5 + sin(place * 2310.0 + 1.0) * 0.5;
          float sharp = 1.0 - smoothstep(0.0015, 0.006, fwidth(place));
          ring.rgb *= 1.0 + 0.10 * fine * sharp; ring.a *= 1.0 + 0.14 * fine * sharp;
          // The planet's shadow: this spot is behind it and close to the line of its light.
          vec3 out_ = vWorld - centre;
          float behind = dot(out_, sunlight);
          float beside = length(out_ - behind * sunlight) / radius;
          float light = behind < 0.0 ? smoothstep(0.96, 1.03, beside) : 1.0;
          gl_FragColor = vec4(ring.rgb * (0.03 + 1.05 * light), ring.a * (1.0 - gone));
          #include <colorspace_fragment>
        }`,
    },
    { map, sunlight, centre, radius, ringSize: new Vector2(RINGS.inner, RINGS.outer), gone: 0 },
    (uniforms) => {
      uniforms['gone']!.value = current ? pulse(controls.current.poked, 0.5, 3, 1.6) : 0;
    },
    { side: DoubleSide, transparent: true, depthWrite: false },
  );
  return (
    <mesh rotation-x={-Math.PI / 2} material={material}>
      <ringGeometry args={[radius * RINGS.inner, radius * RINGS.outer, 320, 1]} />
    </mesh>
  );
}

/** What the rings are made of: countless lumps of ice. They fly apart, and find their way back. */
function ringPieces(radius: number) {
  return specks({
    count: 5200,
    solid: true,
    make: (random) => {
      const out = radius * (RINGS.inner + (RINGS.outer - RINGS.inner) * Math.sqrt(random()));
      const around = random() * Math.PI * 2;
      return { at: [Math.cos(around) * out, bell(random) * radius * 0.006, Math.sin(around) * out], colour: random() < 0.5 ? '#efe3cc' : '#c9ab84', size: radius * (0.008 + random() ** 4 * 0.045) };
    },
    move: /* glsl */ `
      vec3 move(vec3 p) {
        float s = clamp(poked / 0.6, 0.0, 1.0) * clamp((5.1 - poked) / 1.8, 0.0, 1.0);
        s = s * s * (3.0 - 2.0 * s);
        vTint.a *= smoothstep(0.0, 0.25, s);
        float a = min(poked, 6.0) * 0.5 * (0.6 + seed);
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
        vec3 way = normalize(vec3(sin(seed * 91.0), 1.4 * sin(seed * 57.0), cos(seed * 133.0)));
        return p + way * length(p) * 0.32 * s * seed;
      }`,
  });
}
