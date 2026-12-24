import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Bolts, LONGEST_STEP, Metal, Round, useDrawing } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

/** Looks like chance: the same press always gives the same side, but nobody can see a pattern. */
const tailsAfter = (pokes: number) => (Math.sin(pokes * 127.1) * 43758.5453) % 1 > 0;

const TURN = Math.PI * 2;
const RIM: Vec3[] = Array.from({ length: 150 }, (_, i) => [Math.cos((i / 150) * TURN) * 0.702, 0, Math.sin((i / 150) * TURN) * 0.702]);

/** Fine engraved lines, as on a banknote: circles that swing. */
function guilloche(pen: CanvasRenderingContext2D, from: number, to: number, lines: number, waves: number) {
  pen.lineWidth = 0.0085;
  for (let k = 0; k < lines; k++) {
    pen.beginPath();
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * TURN;
      const r = from + (to - from) * (0.5 + 0.5 * Math.sin(a * waves + (k / lines) * TURN)) + 0.012 * Math.sin(a * waves * 2 + k);
      pen.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    pen.stroke();
  }
}

const ground = (pen: CanvasRenderingContext2D) => {
  pen.fillStyle = '#606060';
  pen.fillRect(-1, -1, 2, 2);
  pen.strokeStyle = pen.fillStyle = '#d0d0d0';
  guilloche(pen, 0.72, 0.93, 7, 18);
  pen.lineWidth = 0.018;
  for (const r of [0.69, 0.955]) { pen.beginPath(); pen.arc(0, 0, r, 0, TURN); pen.stroke(); }
};

/** Heads: a sun with long and short rays. */
const heads = (pen: CanvasRenderingContext2D) => {
  ground(pen);
  for (let i = 0; i < 48; i++) {
    const [a, long] = [(i / 48) * TURN, i % 2 ? 0.5 : i % 4 ? 0.57 : 0.64];
    pen.beginPath();
    pen.moveTo(Math.cos(a - 0.045) * 0.31, Math.sin(a - 0.045) * 0.31);
    pen.lineTo(Math.cos(a) * long, Math.sin(a) * long);
    pen.lineTo(Math.cos(a + 0.045) * 0.31, Math.sin(a + 0.045) * 0.31);
    pen.fill();
  }
  const soft = pen.createRadialGradient(0, 0, 0, 0, 0, 0.28);
  soft.addColorStop(0, '#ffffff');
  soft.addColorStop(1, '#a0a0a0');
  pen.fillStyle = soft;
  pen.beginPath(); pen.arc(0, 0, 0.28, 0, TURN); pen.fill();
  pen.strokeStyle = '#505050';
  guilloche(pen, 0.05, 0.25, 5, 9);
};

/** Tails: a crescent moon between stars. */
const tails = (pen: CanvasRenderingContext2D) => {
  ground(pen);
  pen.lineWidth = 0.007;
  for (let r = 0.08; r < 0.66; r += 0.034) { pen.globalAlpha = 0.35; pen.beginPath(); pen.arc(0, 0, r, 0, TURN); pen.stroke(); }
  pen.globalAlpha = 1;
  const soft = pen.createLinearGradient(-0.45, 0, 0.3, 0);
  soft.addColorStop(0, '#ffffff');
  soft.addColorStop(1, '#909090');
  pen.fillStyle = soft;
  pen.beginPath(); pen.arc(-0.02, 0, 0.45, 0.62, TURN - 0.62); pen.arc(0.16, 0, 0.345, TURN - 0.85, 0.85, true); pen.fill();
  pen.fillStyle = '#ffffff';
  for (const [x, y, size] of [[0.27, 0.02, 0.1], [0.42, 0.3, 0.05], [0.44, -0.27, 0.06], [0.2, 0.3, 0.035]] as const) {
    pen.beginPath();
    for (let i = 0; i < 16; i++) { const [a, r] = [(i / 16) * TURN, i % 2 ? size * 0.3 : i % 4 ? size * 0.62 : size]; pen.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    pen.fill();
  }
};

/** Spins until it is stopped. Gold is heads, dark steel is tails. */
export function Coin({ controls, current }: ThingProps) {
  const coin = useRef<Group>(null);
  const reliefs = [useDrawing(heads), useDrawing(tails)];
  useFrame((_, delta) => {
    if (!coin.current) return;
    const { moving, poked, pokes, turned } = controls.current;
    const stopped = current && poked < 5;
    if (current && turned !== 0) {
      coin.current.rotation.y += turned;
      controls.current.turned = 0;
    }
    if (stopped) {
      // Slows down and shows one face to the camera.
      const face = -0.3 + (tailsAfter(pokes) ? Math.PI : 0);
      const now = ((coin.current.rotation.y % TURN) + TURN) % TURN;
      const way = (((face - now) % TURN) + TURN * 1.5) % TURN - Math.PI;
      coin.current.rotation.y = now + way * (moving ? Math.min(1, Math.min(delta, LONGEST_STEP) * 7) : 1);
    } else if (moving) coin.current.rotation.y += Math.min(delta, LONGEST_STEP) * 9;
  });
  return (
    <group rotation-x={0.12}>
      <group ref={coin}>
        <group rotation-x={Math.PI / 2}>
          <Round points={[[0.64, -0.052], [0.655, -0.064], [0.69, -0.064], [0.7, -0.052], [0.7, 0.052], [0.69, 0.064], [0.655, 0.064], [0.64, 0.052]]} segments={160}><Metal tone="gold" /></Round>
          <Bolts at={RIM} radius={0.007} height={0.1} sides={6}><Metal tone="gold" /></Bolts>
        </group>
        {reliefs.map((relief, side) => (
          <mesh key={side} position-z={side ? -0.05 : 0.05} rotation-y={side * Math.PI} castShadow receiveShadow>
            <circleGeometry args={[0.65, 128]} />
            {side ? (
              <meshPhysicalMaterial color="#5c8f95" metalness={1} roughness={0.3} bumpMap={relief} bumpScale={9} aoMap={relief} aoMapIntensity={0.6} />
            ) : (
              <meshPhysicalMaterial color="#e6a93f" metalness={1} roughness={0.26} bumpMap={relief} bumpScale={9} aoMap={relief} aoMapIntensity={0.6} />
            )}
          </mesh>
        ))}
      </group>
    </group>
  );
}
