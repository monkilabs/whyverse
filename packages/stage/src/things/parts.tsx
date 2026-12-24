import { useMemo, type ReactNode } from 'react';
import type { ThreeElements } from '@react-three/fiber';
import { CanvasTexture, CatmullRomCurve3, ExtrudeGeometry, Matrix4, NoColorSpace, Path, Shape, SRGBColorSpace, Vector2, Vector3, type InstancedMesh } from 'three';
import { useRough } from '../grain';
import type { Vec3 } from '../types';

/** Models are built from a few machined parts. They cast shadows and mirror the studio. */

const TONES = {
  gold: { color: '#e0a33c', metalness: 1, roughness: 0.24 },
  brass: { color: '#c39a52', metalness: 1, roughness: 0.34 },
  copper: { color: '#c9693a', metalness: 1, roughness: 0.3 },
  steel: { color: '#b9c4c4', metalness: 1, roughness: 0.3 },
  dull: { color: '#7f8d90', metalness: 0.9, roughness: 0.52 },
  black: { color: '#0d1c21', metalness: 0.55, roughness: 0.42 },
  white: { color: '#dfe2dc', metalness: 0.05, roughness: 0.55 },
  teal: { color: '#0b5a66', metalness: 0.4, roughness: 0.45 },
  rust: { color: '#8f2f12', metalness: 0.3, roughness: 0.5 },
} as const;
export type Tone = keyof typeof TONES;

type Physical = ThreeElements['meshPhysicalMaterial'];

/** Metal and paint with the small unevenness that real surfaces have. */
export function Metal({ tone = 'steel', scale = 1, ...rest }: Omit<Physical, 'scale'> & { tone?: Tone; scale?: number }) {
  const grain = useRough();
  const rough = useMemo(() => {
    const own = grain.clone();
    own.repeat.set(scale, scale);
    own.needsUpdate = true;
    return own;
  }, [grain, scale]);
  const look = TONES[tone];
    return <meshPhysicalMaterial {...look} roughness={look.roughness * 1.15} roughnessMap={rough} bumpMap={rough} bumpScale={0.04} envMapIntensity={1.15} {...rest} />;
}

interface PartProps {
  children: ReactNode;
  position?: Vec3;
  rotation?: Vec3;
}

/** A turned part: the profile, from the axis outwards, goes once around the upright axis. */
export function Round({ points, segments = 96, children, ...place }: PartProps & { points: readonly (readonly [radius: number, height: number])[]; segments?: number }) {
  const profile = useMemo(() => points.map(([x, y]) => new Vector2(x, y)), [points]);
  return (
    <mesh {...place} castShadow receiveShadow>
      <latheGeometry args={[profile, segments]} />
      {children}
    </mesh>
  );
}

const outline = (width: number, height: number, corner: number, into: Shape | Path) => {
  const [x, y, r] = [width / 2, height / 2, Math.min(corner, width / 2, height / 2)];
  into.moveTo(-x + r, -y).lineTo(x - r, -y);
  into.absarc(x - r, -y + r, r, -Math.PI / 2, 0).lineTo(x, y - r);
  into.absarc(x - r, y - r, r, 0, Math.PI / 2).lineTo(-x + r, y);
  into.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI).lineTo(-x, -y + r);
  into.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return into;
};

/** A block with rounded corners and broken edges. `size` is width, height and thickness; it lies in the x-y plane. */
export function Slab({ size: [width, height, thick], corner = 0.02, bevel = 0.008, holes = [], children, ...place }: PartProps & { size: Vec3; corner?: number; bevel?: number; holes?: readonly (readonly [x: number, y: number, width: number, height: number, corner?: number])[] }) {
  const geometry = useMemo(() => {
    const shape = outline(width - bevel * 2, height - bevel * 2, corner, new Shape()) as Shape;
    for (const [x, y, w, h, r = 0.005] of holes) {
      const hole = outline(w + bevel * 2, h + bevel * 2, r + bevel, new Path());
      const points = hole.getPoints(8).map((point) => point.add(new Vector2(x, y)));
      shape.holes.push(new Path(points.reverse()));
    }
    const made = new ExtrudeGeometry(shape, { depth: thick - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
    return made.translate(0, 0, -(thick - bevel * 2) / 2);
  }, [width, height, thick, corner, bevel, holes]);
  return <mesh {...place} geometry={geometry} castShadow receiveShadow>{children}</mesh>;
}

/** A frame around an opening. */
export function Frame({ size: [width, height, thick], border, corner = 0.02, ...rest }: Omit<Parameters<typeof Slab>[0], 'holes'> & { border: number }) {
  const holes = useMemo(() => [[0, 0, width - border * 2, height - border * 2, Math.max(0.006, corner - border)] as const], [width, height, border, corner]);
  return <Slab size={[width, height, thick]} corner={corner} holes={holes} {...rest} />;
}

/** A flat, thin plate that glows or carries a picture. */
export function Panel({ width, height, children, ...place }: PartProps & { width: number; height: number }) {
  return <mesh {...place}><planeGeometry args={[width, height]} />{children}</mesh>;
}

/** A bent pipe or cable through some points. */
export function Pipe({ through, width, segments = 64, closed = false, children, ...place }: PartProps & { through: readonly Vec3[]; width: number; segments?: number; closed?: boolean }) {
  const curve = useMemo(() => new CatmullRomCurve3(through.map((point) => new Vector3(...point)), closed, 'catmullrom', 0.5), [through, closed]);
  return (
    <mesh {...place} castShadow receiveShadow>
      <tubeGeometry args={[curve, segments, width, 12, closed]} />
      {children}
    </mesh>
  );
}

/** Many equal bolts, or other small round parts, each at its own place. They stand along y, or along `axis`. */
export function Bolts({ at, radius, height, sides = 6, axis = 'y', children }: { at: readonly Vec3[]; radius: number; height: number; sides?: number; axis?: 'x' | 'y' | 'z'; children: ReactNode }) {
  const place = (mesh: InstancedMesh | null) => {
    if (!mesh) return;
    const turn = axis === 'x' ? new Matrix4().makeRotationZ(Math.PI / 2) : axis === 'z' ? new Matrix4().makeRotationX(Math.PI / 2) : new Matrix4();
    at.forEach((point, i) => mesh.setMatrixAt(i, new Matrix4().makeTranslation(...point).multiply(turn)));
    mesh.instanceMatrix.needsUpdate = true;
  };
  return (
    <instancedMesh ref={place} args={[undefined, undefined, at.length]} castShadow receiveShadow frustumCulled={false}>
      <cylinderGeometry args={[radius, radius, height, sides]} />
      {children}
    </instancedMesh>
  );
}

/** A drawing as a texture: for engravings, labels and scales. `draw` gets a square canvas with the middle at 0, 0 and edges at -1 and 1. */
export function useDrawing(draw: (pen: CanvasRenderingContext2D) => void, colour = false, side = 1024): CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = side;
    const pen = canvas.getContext('2d')!;
    pen.setTransform(side / 2, 0, 0, -side / 2, side / 2, side / 2);
    pen.lineCap = 'round';
    draw(pen);
    const picture = new CanvasTexture(canvas);
    picture.colorSpace = colour ? SRGBColorSpace : NoColorSpace;
    picture.anisotropy = 8;
    return picture;
  }, [draw, colour, side]);
}
