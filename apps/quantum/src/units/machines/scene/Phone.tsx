import { Bolts, card, Frame, Metal, Pipe, Round, Slab, Turning, useDrawing } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const [W, H] = [0.8, 1.62];

/** The screen: thousands of tiny lamps. A press switches them on in a wave. */
const Lamps = card({
  size: 0.9, solid: true, flat: true,
  paint: /* glsl */ `
    float ridge(float x, float k) { return (noise(vec3(x * 2.2 + k * 7.0, k, 0.0)) * 0.6 + noise(vec3(x * 6.0 + k * 3.0, k, 1.0)) * 0.26 + noise(vec3(x * 17.0, k, 2.0)) * 0.1 + noise(vec3(x * 46.0, k, 3.0)) * 0.035); }
    vec4 paint(vec2 p) {
      vec2 half_ = vec2(0.415, 0.87), q = abs(p) - half_ + 0.07;
      float edge = length(max(q, 0.0)) - 0.07;
      if (edge > 0.0) return vec4(0.0);
      vec2 cell = floor(p * 84.0), in_ = fract(p * 84.0) - 0.5;
      // From afar the single lamps cannot be told apart.
      float close_ = smoothstep(0.34, 0.12, fwidth(p.y * 84.0));
      float luck = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
      float since = poked < 90.0 ? poked : 9.0;
      vec2 c = cell / 84.0;
      float on = smoothstep(0.0, 0.35, since - length(c + vec2(0.0, 0.6)) * 0.9);
      // Dusk over mountains, range behind range.
      vec3 tone = mix(vec3(0.85, 0.36, 0.08), vec3(0.01, 0.17, 0.21), smoothstep(-0.1, 0.75, c.y));
      tone += vec3(1.0, 0.85, 0.6) * step(0.992, luck) * smoothstep(0.1, 0.6, c.y) * (0.6 + 0.4 * sin(time * 3.0 + luck * 900.0));
      float sun = length(c - vec2(0.1, 0.13));
      tone = mix(tone, vec3(1.0, 0.78, 0.42), smoothstep(0.125, 0.115, sun)) + vec3(0.9, 0.35, 0.06) * exp(-sun * 6.0) * 0.45;
      for (int i = 0; i < 5; i++) {
        float k = float(i), top = 0.10 - k * 0.17 + ridge(c.x + time * 0.004 * (k + 1.0), k) * 0.42 - 0.12;
        tone = mix(tone, mix(vec3(0.50, 0.25, 0.10), vec3(0.0, 0.05, 0.07), k / 4.0) * (0.75 + 0.5 * smoothstep(0.12, 0.0, top - c.y)), step(c.y, top));
      }
      // Three lamps to a dot: red, green and blue. Each flickers a little, electrons that jump.
      vec3 lamp = smoothstep(0.17, 0.10, abs(vec3(in_.x + 0.31, in_.x, in_.x - 0.31))) * smoothstep(0.46, 0.36, abs(in_.y));
      vec3 light = tone * mix(vec3(1.0), lamp * 1.9 + 0.35, close_) * on * (0.88 + 0.24 * sin(time * (3.0 + luck * 9.0) + luck * 50.0) * 0.5);
      return vec4(light * 1.25 + vec3(0.004, 0.014, 0.018), 1.0);
    }`,
});

/** The lines of a circuit board, drawn as they are laid: straight and at 45 degrees. */
const tracks = (pen: CanvasRenderingContext2D) => {
  pen.fillStyle = '#03363c';
  pen.fillRect(-1, -1, 2, 2);
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  pen.lineWidth = 0.006;
  for (let i = 0; i < 260; i++) {
    pen.strokeStyle = random() < 0.8 ? '#0a6a6c' : '#c8923c';
    let [x, y] = [Math.round((random() * 2 - 1) * 40) / 40, Math.round((random() * 2 - 1) * 40) / 40];
    pen.beginPath();
    pen.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      const a = (Math.floor(random() * 8) * Math.PI) / 4, long = 0.05 + random() * 0.22;
      pen.lineTo((x += Math.cos(a) * long), (y += Math.sin(a) * long));
    }
    pen.stroke();
    pen.fillStyle = '#d8a850';
    pen.beginPath(); pen.arc(x, y, 0.011, 0, 7); pen.fill();
  }
};

/** The letters on the chips and the battery are only lines: nothing to read, as on real ones. */
const print = (pen: CanvasRenderingContext2D) => {
  pen.fillStyle = '#0b1c21';
  pen.fillRect(-1, -1, 2, 2);
  pen.strokeStyle = '#5f7f80';
  pen.lineWidth = 0.03;
  for (const [y, to] of [[0.3, 0.5], [0.12, 0.2], [-0.06, 0.6], [-0.24, -0.1]] as const) { pen.beginPath(); pen.moveTo(-0.6, y); pen.lineTo(to, y); pen.stroke(); }
  pen.beginPath(); pen.arc(-0.7, 0.7, 0.07, 0, 7); pen.stroke();
};

const CHIPS: { at: [number, number]; size: Vec3; metal?: boolean }[] = [
  { at: [0.1, 0.47], size: [0.26, 0.26, 0.03] }, { at: [-0.2, 0.52], size: [0.2, 0.15, 0.024] }, { at: [-0.2, 0.32], size: [0.18, 0.16, 0.024], metal: true },
  { at: [0.27, 0.24], size: [0.12, 0.1, 0.02] }, { at: [0.08, 0.24], size: [0.16, 0.1, 0.02], metal: true }, { at: [0.28, 0.65], size: [0.12, 0.1, 0.03], metal: true },
];
const SMALL: Vec3[] = Array.from({ length: 74 }, (_, i): Vec3 => [((i * 0.618) % 1 - 0.5) * 0.7, 0.16 + ((i * 0.7548) % 1) * 0.58, 0.016]);

/** A phone taken apart: glass, lamps, the board with its chips, the battery and the back with the cameras. */
export function Phone(props: ThingProps) {
  const [lines, letters] = [useDrawing(tracks, true), useDrawing(print, true, 256)];
  return (
    <Turning {...props}>
      <group position-z={0.66}>
        <Slab size={[W, H, 0.014]} corner={0.11} bevel={0.005}><meshPhysicalMaterial color="#94d2bd" transparent opacity={0.05} roughness={0.02} clearcoat={0.5} depthWrite={false} envMapIntensity={0.8} /></Slab>
        <Frame size={[W, H, 0.012]} border={0.016} corner={0.11} bevel={0.003}><meshPhysicalMaterial color="#02161c" roughness={0.1} clearcoat={1} /></Frame>
      </group>
      <group position-z={0.3}>
        <Slab size={[W * 0.97, H * 0.985, 0.018]} position={[0, 0, -0.012]} corner={0.1} bevel={0.004}><Metal tone="black" /></Slab>
        <Lamps {...props} />
        <Pipe through={[[-0.1, -0.75, -0.02], [-0.1, -0.8, -0.1], [-0.12, -0.7, -0.24], [-0.12, -0.6, -0.3]]} width={0.012}><meshStandardMaterial color="#ca8a2c" roughness={0.4} metalness={0.7} /></Pipe>
      </group>
      <group position-z={-0.14}>
        <Slab size={[W * 0.9, 0.68, 0.016]} position={[0, 0.45, 0]} corner={0.05} bevel={0.003}><meshPhysicalMaterial map={lines} color="#c9e8df" roughness={0.42} clearcoat={0.6} /></Slab>
        {CHIPS.map(({ at: [x, y], size, metal }) => (
          <group key={`${x}${y}`} position={[x, y, 0.01 + size[2] / 2]}>
            <Slab size={size} corner={0.008} bevel={0.004}>{metal ? <Metal tone="steel" /> : <meshPhysicalMaterial color="#0b1c21" roughness={0.45} />}</Slab>
            {!metal && <mesh position-z={size[2] / 2 + 0.0006}><planeGeometry args={[size[0] * 0.86, size[1] * 0.86]} /><meshStandardMaterial map={letters} roughness={0.5} /></mesh>}
          </group>
        ))}
        <Bolts at={SMALL} radius={0.008} height={0.013} sides={4} axis="z"><Metal tone="gold" /></Bolts>
        <Bolts at={[[-0.32, 0.75, 0.012], [0.33, 0.75, 0.012], [-0.32, 0.15, 0.012], [0.33, 0.15, 0.012]]} radius={0.017} height={0.012} sides={20} axis="z"><Metal tone="steel" /></Bolts>
        {/* The battery, and the socket at the bottom. */}
        <Slab size={[0.62, 0.78, 0.05]} position={[0, -0.34, 0]} corner={0.02} bevel={0.012}><meshPhysicalMaterial color="#152a30" roughness={0.36} clearcoat={0.5} /></Slab>
        <mesh position={[0, -0.34, 0.0256]}><planeGeometry args={[0.4, 0.4]} /><meshStandardMaterial map={letters} roughness={0.5} transparent opacity={0.8} /></mesh>
        <Slab size={[0.62, 0.05, 0.052]} position={[0, 0.03, 0]} corner={0.01}><Metal tone="copper" /></Slab>
        <Frame size={[0.2, 0.06, 0.05]} position={[0, -0.78, 0]} border={0.012} corner={0.028} bevel={0.003}><Metal tone="steel" /></Frame>
      </group>
      <group position-z={-0.6}>
        <Slab size={[W, H, 0.03]} corner={0.11} bevel={0.01}><Metal tone="teal" /></Slab>
        <Frame size={[W, H, 0.09]} position={[0, 0, 0.03]} border={0.018} corner={0.11} bevel={0.006}><Metal tone="steel" /></Frame>
        <group position={[-0.2, 0.56, 0.05]} rotation-x={Math.PI / 2}>
          <Round points={[[0, 0.0], [0.05, 0.0], [0.05, 0.03], [0.1, 0.03], [0.11, 0.02], [0.11, -0.05]]}><Metal tone="black" /></Round>
          <mesh position-y={0.004}><sphereGeometry args={[0.05, 32, 16]} /><meshPhysicalMaterial color="#0a4a58" roughness={0.02} clearcoat={1} metalness={0.4} /></mesh>
        </group>
        {/* The coil that charges it through the air. */}
        {Array.from({ length: 9 }, (_, i) => 0.13 + i * 0.016).map((r) => <mesh key={r} position={[0, -0.16, 0.024]}><torusGeometry args={[r, 0.0062, 8, 72]} /><Metal tone="copper" /></mesh>)}
      </group>
    </Turning>
  );
}
