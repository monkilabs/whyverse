import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, Object3D, type InstancedMesh } from 'three';
import { randomFrom, Slab, threads, together, Turning } from '@stage/things';
import type { ThingProps } from '@stage';

const N = 44;
const STEP = 1.36 / N;

/** Blocks in streets: what a chip looks like when you come close enough. */
function Blocks(props: ThingProps) {
  const mesh = useRef<InstancedMesh>(null);
  const blocks = useMemo(() => {
    const random = randomFrom(23);
    const one = new Object3D();
    const tones = ['#c39a52', '#4f9aa0', '#2c6a75', '#8fb9bd', '#a86a3a'].map((tone) => new Color(tone));
    const all: { matrix: Object3D['matrix']; colour: Color }[] = [];
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        // Wide streets every eleven blocks, narrow ones between.
        if (i % 11 === 0 || j % 11 === 0) continue;
        const quarter = Math.sin(Math.floor(i / 11) * 12.9 + Math.floor(j / 11) * 78.2) * 43758.5;
        const kind = quarter - Math.floor(quarter);
        const high = kind < 0.3 ? 0.02 : kind < 0.65 ? 0.03 + random() * 0.05 : 0.02 + random() ** 4 * 0.22;
        if (kind >= 0.3 && random() < 0.08) continue;
        one.position.set((i - N / 2 + 0.5) * STEP, 0.035 + high / 2, (j - N / 2 + 0.5) * STEP);
        one.scale.set(STEP * (kind < 0.3 ? 0.42 : 0.72), high, STEP * 0.72);
        one.updateMatrix();
        all.push({ matrix: one.matrix.clone(), colour: tones[Math.floor((kind * 3 + random() * 2.2)) % tones.length]! });
      }
    return all;
  }, []);
  useLayoutEffect(() => {
    blocks.forEach(({ matrix, colour }, i) => { mesh.current?.setMatrixAt(i, matrix); mesh.current?.setColorAt(i, colour); });
    if (mesh.current) { mesh.current.instanceMatrix.needsUpdate = true; if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true; }
  }, [blocks]);
  return (
    <Turning {...props} spin={0.4}>
      <group rotation-x={-Math.PI / 2}>
        <Slab size={[1.62, 1.62, 0.07]} position={[0, 0, -0.03]} corner={0.03}><meshPhysicalMaterial color="#06343b" roughness={0.3} clearcoat={0.8} /></Slab>
        <Slab size={[1.44, 1.44, 0.05]} position={[0, 0, 0.012]} corner={0.01} bevel={0.004}><meshPhysicalMaterial color="#0a1f26" roughness={0.16} metalness={0.6} clearcoat={1} /></Slab>
      </group>
      <instancedMesh ref={mesh} args={[undefined, undefined, blocks.length]} castShadow receiveShadow frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshPhysicalMaterial roughness={0.3} metalness={0.75} /></instancedMesh>
    </Turning>
  );
}
/** Signals in the streets. They turn at right angles, and a press sends a whole wave of them. */
const Traffic = threads({
  count: 210, points: 60, width: 0.0062, strength: 2.2, colour: (random) => (random() < 0.6 ? '#7fe3ff' : '#ffd48a'),
  path: `vec3 path(float s, float id) {
    float street = ${(1.36 / 4).toFixed(3)}, wave = poked < 6.0 ? poked : -9.0;
    float head = fract(luck.x + time * (0.05 + 0.05 * luck.y)), at = head - (1.0 - s) * 0.10;
    float lane = (floor(luck.z * 5.0) - 2.0) * street + (luck.y - 0.5) * 0.03, cross_ = (floor(luck.w * 5.0) - 2.0) * street;
    float x = -0.70 + at * 2.1; vec2 p = x < cross_ ? vec2(x, lane) : vec2(cross_, lane + (x - cross_) * (luck.x > 0.5 ? 1.0 : -1.0));
    if (mod(id, 2.0) > 0.5) p = p.yx;
    float r = length(p - vec2(-0.7, 0.7)), front = exp(-pow((r - wave * 0.62) * 3.4, 2.0));
    vTint.a = s * s * step(max(abs(p.x), abs(p.y)), 0.70) * (0.85 + 2.4 * front); wide = 1.0 + front * 1.4;
    return vec3(p.x, 0.052, p.y);
  }`,
});
export const City = together(Blocks, Traffic);
