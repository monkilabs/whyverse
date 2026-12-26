// Where the camera stands. The test projects points the way a screen does, and asks where they land.
import { PerspectiveCamera, Vector3 } from 'three';
import { viewOf, wideViewOf } from '../src/StageView';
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

describe('STAGE-10 a wide view', () => {
  const at: Vec3 = [76, 0, 1];
  const def: SceneDef = { Thing, radius: 1.5, wide: 60 };
  // A large screen, a small laptop, a tablet both ways, a phone both ways.
  const windows: [width: number, height: number, beside: boolean][] = [[1920, 980, true], [1366, 550, true], [1024, 670, false], [820, 1080, false], [360, 540, false], [740, 260, false]];

  /** From 0 to 1 across the screen, from its left and from its upper edge. */
  function place([width, height, beside]: [number, number, boolean], point: Vec3) {
    const { camera: eye, target } = wideViewOf(def, at, width, height, beside);
    const camera = new PerspectiveCamera(35, width / height, 0.05, 9000);
    camera.position.set(...eye);
    camera.lookAt(new Vector3(...target));
    // Beside the words, all pictures stand a twentieth of the height above the middle.
    if (beside) camera.setViewOffset(width, height, 0, height * 0.05, width, height);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const { x, y } = new Vector3(...at).add(new Vector3(...point)).project(camera);
    return { x: (x + 1) / 2, y: (1 - y) / 2 };
  }

  test.each(windows)('has both ends on a screen of %i by %i, and room for words below or beside them', (...size) => {
    const [width, height] = size;
    const upright = height > width;
    const along = (far: number): Vec3 => (upright ? [0, far * 1.5, 0] : [far * 1.5, 0, 0]);
    const [near, far] = [place(size, along(-1)), place(size, along(60))];
    for (const { x, y } of [near, far]) {
      expect(x).toBeGreaterThan(0.03);
      expect(x).toBeLessThan(upright ? 0.25 : 0.97);
      expect(y).toBeGreaterThan(0.03);
      expect(y).toBeLessThan(upright ? 0.97 : 0.55);
    }
    // It uses the longer side: from left to right, or from below upwards.
    if (upright) {
      expect(near.x).toBeCloseTo(far.x, 6);
      expect(near.y - far.y).toBeGreaterThan(0.8);
    } else {
      expect(near.y).toBeCloseTo(far.y, 6);
      expect(far.x - near.x).toBeGreaterThan(0.85);
    }
    // To scale: the thing is as large as its share of the way.
    const [one, two] = [place(size, along(-1)), place(size, along(1))];
    expect(Math.hypot(two.x - one.x, two.y - one.y) / Math.hypot(far.x - near.x, far.y - near.y)).toBeCloseTo(2 / 61, 6);
  });
});
