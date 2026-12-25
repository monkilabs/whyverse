import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Matrix4, Object3D, Vector3, type InstancedMesh, type MeshPhysicalMaterial } from 'three';
import { clamp, randomFrom, Turning } from '@stage/things';
import type { ThingProps, Vec3 } from '@stage';

const [WIDE, HIGH, DEEP, GAP] = [9, 7, 4, 0.205];
const UP = new Vector3(0, 1, 0);

/** Electrons in a piece of iron, each a small arrow. They agree until it gets too hot. */
export function Arrows(props: ThingProps) {
  const shafts = useRef<InstancedMesh>(null);
  const heads = useRef<InstancedMesh>(null);
  const paint = useRef<(MeshPhysicalMaterial | null)[]>([]);
  const all = useMemo(() => {
    const random = randomFrom(11);
    return Array.from({ length: WIDE * HIGH * DEEP }, (_, i) => ({
      at: [((i % WIDE) - (WIDE - 1) / 2) * GAP, ((Math.floor(i / WIDE) % HIGH) - (HIGH - 1) / 2) * GAP, (Math.floor(i / WIDE / HIGH) - (DEEP - 1) / 2) * GAP] as Vec3,
      wild: new Vector3(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1).normalize(),
      luck: random() * 50,
    }));
  }, []);
  const tools = useMemo(() => ({ one: new Object3D(), way: new Vector3(), move: new Matrix4(), cold: new Color('#8fd3c4'), hot: new Color('#ff6a2a'), glow: new Color('#d83a08') }), []);
  useFrame(() => {
    const { dial, time } = props.controls.current;
    // The order fades slowly at first, and then all at once.
    const order = dial < 0.86 ? Math.sqrt(1 - (dial / 0.86) ** 3) : 0;
    all.forEach(({ at, wild, luck }, i) => {
      const { one, way } = tools;
      const speed = 0.7 + dial * 3;
      way.set(Math.sin(time * speed + luck), Math.sin(time * speed * 0.8 + luck * 2), Math.cos(time * speed * 1.1 + luck * 3)).multiplyScalar(0.55).add(wild);
      way.multiplyScalar(0.10 + dial * 1.0).addScaledVector(UP, order * 1.6).normalize();
      one.position.set(...at);
      one.quaternion.setFromUnitVectors(UP, way);
      one.updateMatrix();
      shafts.current?.setMatrixAt(i, one.matrix);
      heads.current?.setMatrixAt(i, tools.move.copy(one.matrix).multiply(HEAD));
    });
    for (const mesh of [shafts.current, heads.current]) if (mesh) mesh.instanceMatrix.needsUpdate = true;
    const heat = clamp((dial - 0.25) / 0.7);
    paint.current.forEach((material) => { material?.color.copy(tools.cold).lerp(tools.hot, heat); material?.emissive.copy(tools.glow).multiplyScalar(heat * 0.9); });
  });
  const skin = (i: number) => <meshPhysicalMaterial ref={(material) => { paint.current[i] = material; }} roughness={0.3} metalness={0.45} clearcoat={0.6} />;
  return (
    <Turning {...props} spin={0.5}>
      <instancedMesh ref={shafts} args={[undefined, undefined, all.length]} castShadow frustumCulled={false}><cylinderGeometry args={[0.014, 0.014, 0.12, 10]} />{skin(0)}</instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, all.length]} castShadow frustumCulled={false}><coneGeometry args={[0.036, 0.075, 14]} />{skin(1)}</instancedMesh>
    </Turning>
  );
}
const HEAD = new Matrix4().makeTranslation(0, 0.085, 0);
