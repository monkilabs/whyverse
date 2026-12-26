'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  BackSide, BufferAttribute, BufferGeometry, Color, DataTexture, FileLoader, LinearFilter, MirroredRepeatWrapping,
  NoToneMapping, PerspectiveCamera, RGFormat, Vector3, type Group, type ShaderMaterial, type WebGLRenderTarget,
} from 'three';
import { files } from './files';
import { Finish } from './Finish';
import { Light } from './Light';
import { createPace } from './pace';
import { clamp, ease, LIGHT, LONGEST_STEP, randomFrom, usePixelRatio, useShader } from './shader';
import { flickerOf, skyAt } from './sky';
import { isUpright, widen } from './wide';
import type { Backdrop, Controls, SceneDef, Scenes, Vec3 } from './types';

/** From this width on, the words stand on both sides. The style sheet has the same number. */
const WIDE = 1200;
/** On such a screen the middle of the picture is this share of the height above the middle: its buttons stand below it. The style sheet has it as `--mid`. */
const LIFT = 0.05;
const FIELD_OF_VIEW = 35;
/** In seconds. */
const LONGEST_FLIGHT = 3.4;
const FROM: Vec3 = [-0.45, 0.17, 0.88];

/** One after the other, with room between them for the camera. */
export function placesOf(scenes: Scenes): Record<string, Vec3> {
  let x = 0;
  let before = 0;
  return Object.fromEntries(
    Object.entries(scenes).map(([id, { at, radius }], index): [string, Vec3] => {
      if (at) return [id, at];
      x += index === 0 ? 0 : (before + radius) * 4 + 6;
      before = radius;
      return [id, [x, Math.sin(index * 1.7) * radius * 0.6, Math.cos(index * 2.1) * radius * 1.2]];
    }),
  );
}

/** How much of the height a thing fills. */
const shareOf = (aspect: number, wide: boolean) => (wide ? Math.min(0.62, aspect * 0.38) : Math.min(0.66, aspect * 0.7));

/** Where the camera stands to show a thing on a screen of this shape. */
export function viewOf({ radius, room = 1, from = FROM, middle = [0, 0] }: SceneDef, at: Vec3, width: number, height: number, wide = width >= WIDE): { camera: Vec3; target: Vec3 } {
  const aspect = width / height;
  const share = shareOf(aspect, wide);
  const distance = (radius * room) / (share * Math.tan((FIELD_OF_VIEW * Math.PI) / 360));
  // Not every thing has its middle at its origin. The camera looks at the middle, from the same side.
  const [x, y, z] = from;
  const [length, flat] = [Math.hypot(x, y, z), Math.hypot(x, z)];
  const [right, up] = [[z / flat, 0, -x / flat], [(-x * y) / (flat * length), flat / length, (-y * z) / (flat * length)]] as const;
  const target = at.map((each, i) => each + (middle[0] * right[i]! + middle[1] * up[i]!) * radius) as Vec3;
  return { camera: target.map((each, i) => each + (from[i]! / length) * distance) as Vec3, target };
}

/**
 * What a wide view takes of the longer side of the picture, and how far it stands from the middle, as shares of the height or the width:
 * across the picture it is a little above the middle, with words below it. Upwards it is on the left, with words on its right.
 */
const STRIP = { across: 0.88, lift: 0.08, up: 0.86, left: 0.32 };

/** Where the camera stands for the wide view of a thing. */
export function wideViewOf({ radius, wide = 1 }: SceneDef, at: Vec3, width: number, height: number, beside = width >= WIDE): { camera: Vec3; target: Vec3 } {
  const upright = isUpright({ width, height });
  const length = (wide + 1) * radius;
  const middle = ((wide - 1) / 2) * radius;
  /** Half of the height that the camera sees at the distance of the thing. */
  const half = length / 2 / (upright ? STRIP.up : (STRIP.across * width) / height);
  const target: Vec3 = upright
    ? [at[0] + (2 * half * width * STRIP.left) / height, at[1] + middle, at[2]]
    : [at[0] + middle, at[1] - 2 * half * (STRIP.lift - (beside ? LIFT : 0)), at[2]];
  return { camera: [target[0], target[1], target[2] + half / Math.tan((FIELD_OF_VIEW * Math.PI) / 360)], target };
}

export interface StageViewProps {
  scenes: Scenes;
  backdrop: Backdrop;
  stop: string;
  moving: boolean;
  /** False while nobody can see it. */
  awake: boolean;
  controls: RefObject<Controls>;
  /** Called when the thing of a stop is on the screen, with the name of the stop. */
  onReady(stop: string): void;
  /** Hands out the function that draws one more frame, for a scene that stands still. */
  onDraw(draw: () => void): void;
  onLost(): void;
}

export function StageView({ scenes, backdrop, stop, moving, awake, controls, onReady, onDraw, onLost }: StageViewProps) {
  const ids = useMemo(() => Object.keys(scenes), [scenes]);
  const places = useMemo(() => placesOf(scenes), [scenes]);
  // The neighbours get ready: they are where the visitor goes next.
  const at = Math.max(0, ids.indexOf(stop));
  const [ready, setReady] = useState<ReadonlySet<string>>(() => new Set([stop]));
  useEffect(() => setReady((before) => new Set([...before, ...ids.slice(Math.max(0, at - 1), at + 2)])), [ids, at]);
  // Only two are ever drawn: where the camera is, and where it comes from until it has arrived.
  const [left, setLeft] = useState(stop);
  useEffect(() => {
    const arrived = setTimeout(() => setLeft(stop), LONGEST_FLIGHT * 1000 + 200);
    return () => clearTimeout(arrived);
  }, [stop]);
  const current = scenes[stop] ?? scenes[ids[0]!]!;

  return (
    <Canvas
      frameloop="demand"
      flat
      dpr={[1, 2]}
      shadows="percentage"
      gl={{ antialias: false, alpha: false, toneMapping: NoToneMapping, powerPreference: 'high-performance' }}
      camera={{ fov: FIELD_OF_VIEW, near: 0.05, far: 9000 }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onLost)}
    >
      <Clock running={awake && moving} controls={controls} onDraw={onDraw} />
      <Pilot def={current} at={places[stop] ?? [0, 0, 0]} stop={stop} awake={awake} controls={controls} />
      <Sky colours={current.sky ?? ['#0a3a45', '#031a22']} controls={controls} />
      <Light at={places[stop] ?? [0, 0, 0]} radius={current.radius} />
      <Lens controls={controls} />
      <Suspense fallback={null}>
        {backdrop === 'stars' ? <Stars controls={controls} /> : <Motes controls={controls} />}
      </Suspense>
      {ids
        .filter((id) => id === stop || ready.has(id))
        .map((id) => {
          const { Thing } = scenes[id]!;
          return (
            <Suspense key={id} fallback={null}>
              <group position={places[id]} visible={id === stop || id === left}>
                <Thing controls={controls} current={id === stop} at={places[id]!} />
              </group>
              <Warm />
              {id === stop && <Ready onReady={() => onReady(id)} />}
            </Suspense>
          );
        })}
    </Canvas>
  );
}

/** The last step of each frame. It knows whether words stand beside the picture. */
function Lens({ controls }: { controls: RefObject<Controls> }) {
  const { width, height } = useThree((state) => state.size);
  return <Finish controls={controls} beside={innerWidth >= WIDE ? { radius: shareOf(width / height, true) / 2, middle: 0.5 + LIFT } : undefined} />;
}

/** Prepares the programs of a new scene while nobody waits for it, so that the flight there doesn't stutter. */
function Warm() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    // Where the browser can't do it beside its other work, it is better done on the way.
    if (!gl.extensions.has('KHR_parallel_shader_compile')) return;
    const before = gl.getRenderTarget();
    gl.setRenderTarget((scene.userData['target'] as WebGLRenderTarget | undefined) ?? null);
    gl.compileAsync(scene, camera).catch((error: unknown) => console.warn('A scene could not be prepared. It will be on the way there.', error));
    gl.setRenderTarget(before);
  }, [gl, scene, camera]);
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  const drawn = useRef(false);
  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    onReady();
  });
  return null;
}

/** Draws at most 60 frames a second, and with fewer pixels on a device that can't keep up. */
function Clock({ running, controls, onDraw }: { running: boolean; controls: RefObject<Controls>; onDraw: (draw: () => void) => void }) {
  const invalidate = useThree((state) => state.invalidate);
  const setDpr = useThree((state) => state.setDpr);
  const dpr = useThree((state) => state.viewport.dpr);
  const pace = useMemo(createPace, []);

  useEffect(() => onDraw(() => invalidate()), [onDraw, invalidate]);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // The first one has nothing before it to be measured against.
      const gap = last ? now - last : 16;
      if (gap < 15) return;
      const next = pace(gap, dpr);
      if (next < dpr) setDpr(next);
      last = now;
      invalidate();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, invalidate, setDpr, dpr, pace]);

  // Before everything else in the frame, so that all things see the same moment and the same turn.
  useFrame((_, delta) => {
    const now = controls.current;
    now.turned = now.dragged;
    now.dragged = 0;
    if (!now.moving) return;
    const step = Math.min(delta, LONGEST_STEP);
    now.wide = widen(now, step);
    now.time += step;
    now.poked += step;
  }, -1);
  return null;
}

interface View { camera: Vector3; target: Vector3 }

/**
 * The way from one view to a much wider one. It gets wider by the same factor in every moment, as our eye expects,
 * and looks away from the thing only as far as the thing stays in the picture. Moves `eye` and `to` by a share of that way.
 */
function wayBetween(near: View, far: View) {
  const from = near.camera.clone().sub(near.target);
  const to = far.camera.clone().sub(far.target);
  const [close, wide] = [from.length(), to.length()];
  const aside = far.target.clone().sub(near.target);
  const [fromSide, toSide, side] = [from.clone().normalize(), to.normalize(), new Vector3()];
  return (share: number, camera: Vector3, target: Vector3) => {
    if (share === 0) return;
    const distance = close * (wide / close) ** share;
    // What a flight that is not over yet still adds.
    camera.sub(near.camera);
    target.addScaledVector(aside, (share * distance) / wide);
    camera.add(near.target).addScaledVector(aside, (share * distance) / wide).addScaledVector(side.lerpVectors(fromSide, toSide, share).normalize(), distance);
  };
}

/** Flies the camera from stop to stop, and lets it lean a little towards the pointer. */
function Pilot({ def, at, stop, awake, controls }: { def: SceneDef; at: Vec3; stop: string; awake: boolean; controls: RefObject<Controls> }) {
  const size = useThree((state) => state.size);
  const camera = useThree((state) => state.camera);
  const base = useRef(new Vector3());
  const target = useRef(new Vector3());
  /** Where the camera really is, and what it looks at: `base` and `target`, and on the way to a wide view more than that. */
  const shown = useRef({ camera: new Vector3(), target: new Vector3() });
  const lean = useRef({ x: 0, y: 0 });
  const flight = useRef<{ fromCamera: Vector3; fromTarget: Vector3; seconds: number; passed: number; arch: number } | null>(null);
  const placed = useRef(false);
  const lastView = useRef<{ camera: Vector3; target: Vector3 } | null>(null);
  const dust = useRef<ShaderMaterial>(null);

  const view = useMemo(() => {
    const { camera: eye, target: to } = viewOf(def, at, size.width, size.height, innerWidth >= WIDE);
    return { camera: new Vector3(...eye), target: new Vector3(...to) };
  }, [def, at, size.width, size.height]);
  const pullBack = useMemo(() => {
    if (def.wide === undefined) return undefined;
    const { camera: eye, target: to } = wideViewOf(def, at, size.width, size.height, innerWidth >= WIDE);
    return wayBetween(view, { camera: new Vector3(...eye), target: new Vector3(...to) });
  }, [def, at, view, size.width, size.height]);

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    if (innerWidth >= WIDE) camera.setViewOffset(size.width, size.height, 0, size.height * LIFT, size.width, size.height);
    else camera.clearViewOffset();
  }, [camera, size.width, size.height]);

  // A flight that nobody sees the start of would only be in the way.
  const wasAwake = useRef(awake);
  const lastStop = useRef(stop);
  // Before the next frame, and not some time after it: without motion there is no later one that would show the new place.
  useLayoutEffect(() => {
    const newStop = lastStop.current !== stop;
    lastStop.current = stop;
    const seen = wasAwake.current;
    wasAwake.current = awake;
    if (!newStop && placed.current && lastView.current === view) return;
    lastView.current = view;
    if (!placed.current || !newStop || !seen || !controls.current.moving) {
      placed.current = true;
      flight.current = null;
      base.current.copy(view.camera);
      target.current.copy(view.target);
      shown.current.camera.copy(view.camera);
      shown.current.target.copy(view.target);
      return;
    }
    const way = shown.current.camera.distanceTo(view.camera);
    flight.current = {
      fromCamera: shown.current.camera.clone(),
      fromTarget: shown.current.target.clone(),
      seconds: Math.min(LONGEST_FLIGHT, 1.3 + Math.log10(1 + way) * 0.7),
      passed: 0,
      arch: Math.min(way * 0.22, 90),
    };
  }, [stop, view, awake, controls]);

  useFrame((_, delta) => {
    const now = flight.current;
    let speed = 0;
    if (now) {
      // Motion turned off on the way: be there.
      now.passed = controls.current.moving ? now.passed + Math.min(delta, LONGEST_STEP) : now.seconds;
      const share = Math.min(1, now.passed / now.seconds);
      const eased = ease(share);
      base.current.lerpVectors(now.fromCamera, view.camera, eased);
      base.current.z += Math.sin(eased * Math.PI) * now.arch;
      target.current.lerpVectors(now.fromTarget, view.target, ease(Math.min(1, share * 1.25)));
      speed = Math.sin(share * Math.PI);
      if (share === 1) flight.current = null;
    }
    const { camera: eye, target: to } = shown.current;
    eye.copy(base.current);
    to.copy(target.current);
    pullBack?.(ease(Math.min(1, controls.current.wide * 2)), eye, to);
    const reach = controls.current.moving ? eye.distanceTo(to) * 0.055 : 0;
    const soft = 1 - Math.exp(-Math.min(delta, LONGEST_STEP) * 3);
    lean.current.x += (controls.current.pointer.x * reach - lean.current.x) * soft;
    lean.current.y += (-controls.current.pointer.y * reach - lean.current.y) * soft;
    camera.position.copy(eye);
    camera.lookAt(to);
    camera.translateX(lean.current.x);
    camera.translateY(lean.current.y);
    camera.lookAt(to);
    if (dust.current) dust.current.uniforms['amount']!.value = speed * 0.5;
  });

  return <Dust material={dust} />;
}

/** Specks along the way. They show only while the camera flies, and give it something to pass. */
function Dust({ material }: { material: RefObject<ShaderMaterial | null> }) {
  const pixelRatio = usePixelRatio();
  const geometry = useMemo(() => {
    const random = randomFrom(11);
    const places = Float32Array.from({ length: 2400 * 3 }, (_, i) => (i % 3 === 0 ? -50 + random() * 480 : i % 3 === 1 ? (random() - 0.5) * 70 : (random() - 0.35) * 120));
    return new BufferGeometry().setAttribute('position', new BufferAttribute(places, 3));
  }, []);
  const shader = useShader(
    {
      vertexShader: /* glsl */ `
        uniform float pixelRatio;
        void main() {
          vec4 seen = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * seen;
          gl_PointSize = clamp(26.0 / -seen.z, 1.0, 5.0) * pixelRatio;
        }`,
      fragmentShader: /* glsl */ `
        uniform float amount;
        void main() {
          gl_FragColor = vec4(0.78, 0.86, 1.0, smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5)) * amount);
          #include <colorspace_fragment>
        }`,
    },
    { pixelRatio, amount: 0 },
    undefined,
    LIGHT,
  );
  useEffect(() => {
    material.current = shader;
  }, [material, shader]);
  return <points geometry={geometry} material={shader} frustumCulled={false} />;
}

/** Two soft random fields in one small picture. It is stretched over the whole sky, so it needs little detail. */
function cloudPicture(): DataTexture {
  const [width, height] = [256, 128];
  const random = randomFrom(5);
  const data = new Uint8Array(width * height * 2);
  for (const channel of [0, 1]) {
    const field = new Float32Array(width * height);
    // Five nets of random numbers, each twice as fine and half as strong as the one before.
    for (let net = 4, strength = 0.5; net <= 64; net *= 2, strength *= 0.52) {
      const [across, down] = [net * 2, net];
      const knots = Float32Array.from({ length: across * (down + 1) }, random);
      const knot = (x: number, y: number) => knots[(y % (down + 1)) * across + (x % across)] ?? 0;
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          const [u, v] = [(x / width) * across, (y / height) * down];
          const [i, j] = [Math.floor(u), Math.floor(v)];
          const soft = (t: number) => t * t * (3 - 2 * t);
          const [s, t] = [soft(u - i), soft(v - j)];
          const top = knot(i, j) * (1 - s) + knot(i + 1, j) * s;
          const low = knot(i, j + 1) * (1 - s) + knot(i + 1, j + 1) * s;
          field[y * width + x]! += strength * (top * (1 - t) + low * t);
        }
    }
    field.forEach((value, i) => {
      // All of a row meets in one point at the poles, so there the picture must be even.
      const middle = clamp(Math.sin((Math.floor(i / width) / (height - 1)) * Math.PI) * 1.8 - 0.35);
      data[i * 2 + channel] = clamp((0.52 + (value - 0.52) * middle - 0.38) * 3.1) * 255;
    });
  }
  const texture = new DataTexture(data, width, height, RGFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.wrapS = MirroredRepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/** Clouds of colour, far behind everything. They change slowly from stop to stop. */
function Sky({ colours, controls }: { colours: [string, string]; controls: RefObject<Controls> }) {
  const sphere = useRef<Group>(null);
  const clouds = useMemo(cloudPicture, []);
  const wanted = useMemo(() => colours.map((colour) => new Color(colour)), [colours]);
  const shader = useShader(
    {
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D clouds; uniform vec3 a; uniform vec3 b;
        varying vec2 vUv;
        void main() {
          vec2 cloud = texture2D(clouds, vUv * vec2(1.0, 1.0)).rg;
          // The page's own ink, so that the picture has no edge.
          vec3 colour = vec3(0.0, 0.006, 0.0097) + (a * cloud.r * cloud.r + b * cloud.g * cloud.g) * 0.2;
          gl_FragColor = vec4(colour, 1.0);
          #include <colorspace_fragment>
        }`,
    },
    { clouds, a: colours[0], b: colours[1] },
    ({ a, b }, delta) => {
      const soft = controls.current.moving ? 1 - Math.exp(-delta * 1.6) : 1;
      (a!.value as Color).lerp(wanted[0]!, soft);
      (b!.value as Color).lerp(wanted[1]!, soft);
    },
    { side: BackSide, depthWrite: false },
  );
  useFrame(({ camera }) => sphere.current?.position.copy(camera.position));
  return (
    <group ref={sphere} rotation={[0.4, 2.2, 0.3]} renderOrder={-2}>
      <mesh material={shader} renderOrder={-2}>
        <sphereGeometry args={[7000, 32, 20]} />
      </mesh>
    </group>
  );
}

/** The real sky: 3,058 of the brightest stars, each where it is. Made by `scripts/make-space-assets.py`. It turns slowly, and some of the stars flicker. */
function Stars({ controls }: { controls: RefObject<Controls> }) {
  const file = useLoader(FileLoader, `${files.root}/space/stars.bin`, (loader) => loader.setResponseType('arraybuffer'));
  const pixelRatio = usePixelRatio();
  const sky = useRef<Group>(null);
  const geometry = useMemo(() => {
    if (!(file instanceof ArrayBuffer)) throw new Error('The star file is not binary');
    const data = new Uint16Array(file);
    const count = data.length / 3;
    const places = new Float32Array(count * 3);
    const look = new Float32Array(count * 2);
    const flicker = new Float32Array(count * 2);
    const random = randomFrom(31);
    for (let i = 0; i < count; i++) {
      flicker.set(flickerOf(random), i * 2);
      const longitude = (data[i * 3]! / 65535) * Math.PI * 2;
      const latitude = (data[i * 3 + 1]! / 65535 - 0.5) * Math.PI;
      places.set([Math.cos(latitude) * Math.cos(longitude) * 4000, Math.sin(latitude) * 4000, Math.cos(latitude) * Math.sin(longitude) * 4000], i * 3);
      look.set([(data[i * 3 + 2]! >> 8) / 255, (data[i * 3 + 2]! & 255) / 255], i * 2);
    }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(places, 3)).setAttribute('look', new BufferAttribute(look, 2)).setAttribute('flicker', new BufferAttribute(flicker, 2));
  }, [file]);
  const shader = useShader(
    {
      vertexShader: /* glsl */ `
        attribute vec2 look, flicker; uniform float pixelRatio, seconds; varying vec2 vLook; varying float vBright;
        void main() {
          vLook = look;
          float now = step(0.01, flicker.x) * smoothstep(0.0, 3.0, seconds) * 0.5 * (sin(seconds * flicker.x + flicker.y) + sin(seconds * flicker.x * 1.83 + flicker.y * 3.0));
          vBright = 1.0 + 0.7 * now;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (1.35 + 2.6 * look.x) * (1.0 + 0.22 * now) * pixelRatio;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vLook; varying float vBright;
        void main() {
          float round_ = smoothstep(0.5, 0.12, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(mix(vec3(0.72, 0.83, 1.0), vec3(1.0, 0.84, 0.66), vLook.y), round_ * (0.5 + 0.9 * vLook.x) * vBright);
          #include <colorspace_fragment>
        }`,
    },
    { pixelRatio, seconds: 0 },
    (uniforms) => {
      uniforms['seconds']!.value = skyAt(controls.current.time).seconds;
    },
    LIGHT,
  );
  // Stars are too far to come closer, however long the camera flies.
  useFrame(({ camera }) => {
    if (!sky.current) return;
    sky.current.position.copy(camera.position);
    sky.current.rotation.y = 0.4 + skyAt(controls.current.time).turned;
  });
  return (
    // The band of the Milky Way crosses the screen at a slant.
    <group ref={sky} rotation={[0.5, 0.4, -0.62]}>
      <points geometry={geometry} material={shader} frustumCulled={false} renderOrder={-1} />
    </group>
  );
}

/** For the world of the very small: fine dust that drifts by, as in a beam of light. */
function Motes({ controls }: { controls: RefObject<Controls> }) {
  const pixelRatio = usePixelRatio();
  const field = useRef<Group>(null);
  const geometry = useMemo(() => {
    const random = randomFrom(23);
    const places = new Float32Array(420 * 3);
    const look = new Float32Array(420 * 2);
    for (let i = 0; i < 420; i++) {
      const up = random() * 1.6 - 0.8;
      const around = random() * Math.PI * 2;
      const flat = Math.sqrt(1 - up * up);
      places.set([Math.cos(around) * flat * 4000, up * 4000, Math.sin(around) * flat * 4000], i * 3);
      look.set([random(), random()], i * 2);
    }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(places, 3)).setAttribute('look', new BufferAttribute(look, 2));
  }, []);
  const shader = useShader(
    {
      vertexShader: /* glsl */ `
        attribute vec2 look; uniform float pixelRatio, time; varying vec2 vLook;
        void main() {
          vLook = look;
          vec3 p = position + 90.0 * vec3(sin(time * 0.1 + look.x * 40.0), sin(time * 0.13 + look.y * 40.0), 0.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (1.5 + 4.5 * pow(look.x, 5.0)) * pixelRatio;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vLook;
        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;
          vec3 tone = mix(vec3(0.42, 0.78, 0.72), vec3(0.95, 0.85, 0.62), vLook.y);
          gl_FragColor = vec4(tone, smoothstep(1.0, 0.0, r) * mix(0.18, 0.5, pow(vLook.x, 5.0)));
          #include <colorspace_fragment>
        }`,
    },
    { pixelRatio, time: 0 },
    (uniforms) => {
      uniforms['time']!.value = controls.current.time;
    },
    LIGHT,
  );
  useFrame(({ camera }) => {
    field.current?.position.copy(camera.position);
    if (field.current) field.current.rotation.y = controls.current.time * 0.004;
  });
  return (
    <group ref={field}>
      <points geometry={geometry} material={shader} frustumCulled={false} renderOrder={-1} />
    </group>
  );
}
