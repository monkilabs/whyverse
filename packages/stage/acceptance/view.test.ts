// Where the camera stands. The test projects points the way a screen does, and asks where they land.
import { PerspectiveCamera, Vector3 } from 'three';
import { viewOf } from '../src/StageView';
import type { SceneDef, Vec3 } from '../src/types';

const Thing = () => null;
const [WIDTH, HEIGHT] = [1440, 683];

/** From -1 to 1 across half the height of the screen, so that both directions have the same measure. */
function onScreen(def: SceneDef, at: Vec3, point: Vector3) {
  const { camera: eye, target } = viewOf(def, at, WIDTH, HEIGHT, true);
  const camera = new PerspectiveCamera(35, WIDTH / HEIGHT, 0.05, 9000);
  camera.position.set(...eye);
  camera.lookAt(new Vector3(...target));
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const { x, y } = point.clone().project(camera);
  return { x: (x * WIDTH) / HEIGHT, y };
}

/** Points all over a ball. */
const ball = (radius: number, at: Vec3) =>
  Array.from({ length: 400 }, (_, i) => {
    const [up, around] = [1 - (2 * (i + 0.5)) / 400, i * 2.4];
    const flat = Math.sqrt(1 - up * up);
    return new Vector3(Math.cos(around) * flat, up, Math.sin(around) * flat).multiplyScalar(radius).add(new Vector3(...at));
  });

test('STAGE-9 a ball fills its share of the screen beside the words, from whichever side, and reaches at most a tenth farther', () => {
  for (const from of [[-0.45, 0.17, 0.88], [0.35, 0.62, 0.8], [1, 0, 0]] satisfies Vec3[]) {
    const def = { Thing, radius: 3, from };
    const reach = Math.max(...ball(3, [40, 2, -5]).map((point) => Math.abs(onScreen(def, [40, 2, -5], point).x)));
    expect(reach).toBeGreaterThan(0.6);
    expect(reach).toBeLessThan(0.62 * 1.1);
  }
});

test('STAGE-9 what one sees is in the middle of the picture, also when a thing has its middle elsewhere', () => {
  const at: Vec3 = [10, 0, 4];
  const def = { Thing, radius: 2, room: 1.1, from: [0.3, 0.4, 1] as Vec3 };
  const straight = onScreen(def, at, new Vector3(...at));
  expect(straight.x).toBeCloseTo(0, 6);
  expect(straight.y).toBeCloseTo(0, 6);
  // Its middle is a third of its radius to the right, and a fifth below. So its origin moves to the left, and up.
  const moved = onScreen({ ...def, middle: [1 / 3, -1 / 5] }, at, new Vector3(...at));
  const share = 0.62 / 1.1;
  expect(moved.x).toBeCloseTo(-share / 3, 2);
  expect(moved.y).toBeCloseTo(share / 5, 2);
});
