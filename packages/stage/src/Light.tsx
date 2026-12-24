import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { BackSide, Color, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, type DirectionalLight } from 'three';
import type { Vec3 } from './types';

/** Where the main light comes from: a little from the front, so that we see more of the lit side than of the dark one. */
export const KEY: Vec3 = [-0.62, 0.62, 0.5];

/** What shiny things mirror: a dark room with a large warm lamp, a cold strip of light behind, and one above. */
function room(): Scene {
  const scene = new Scene();
  scene.add(new Mesh(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({ color: new Color('#0d3f4a').multiplyScalar(0.9), side: BackSide })));
  const lamp = (colour: string, strength: number, at: Vec3, width: number, height: number) => {
    const mesh = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(strength), side: 2 }));
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  lamp('#fff0d2', 8, [-9, 7, 7], 12, 8);
  lamp('#8fd6d0', 6, [11, 2, -7], 3, 13);
  lamp('#e9f3ee', 4.5, [1, 13, -1], 14, 6);
  lamp('#ee9b00', 0.9, [4, -9, 8], 12, 4);
  lamp('#cfe8e4', 2.5, [-12, -2, -6], 2, 10);
  return scene;
}

/** Studio light for everything that is built from solid parts. */
export function Light({ at, radius }: { at: Vec3; radius: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const key = useRef<DirectionalLight>(null);
  const target = useMemo(() => new Object3D(), []);

  useEffect(() => {
    const maker = new PMREMGenerator(gl);
    const made = maker.fromScene(room(), 0.03);
    scene.environment = made.texture;
    maker.dispose();
    return () => {
      scene.environment = null;
      made.dispose();
    };
  }, [gl, scene]);

  // The shadow covers the thing the camera is at, whatever its size.
  useEffect(() => {
    const light = key.current;
    if (!light) return;
    const reach = radius * 1.7;
    target.position.set(...at);
    target.updateMatrixWorld();
    light.target = target;
    light.position.set(at[0] + KEY[0] * radius * 6, at[1] + KEY[1] * radius * 6, at[2] + KEY[2] * radius * 6);
    Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: radius * 2, far: radius * 11 });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.normalBias = radius * 0.012;
    light.shadow.needsUpdate = true;
  }, [at, radius, target]);

  return (
    <>
      <directionalLight ref={key} intensity={1.9} color="#fff3df" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={3} shadow-bias={-0.0004} />
      <directionalLight position={[0.8, 0.1, -0.7]} intensity={0.9} color="#8fd6d0" />
    </>
  );
}
