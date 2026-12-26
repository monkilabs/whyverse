// A drag, seen from inside the 3D scene. jsdom draws nothing, so the renderer is a stand-in and the test asks the groups how far they turned.
import { act, createRoot, extend, type ReconcilerRoot } from '@react-three/fiber';
import { Group } from 'three';
import { Turning } from '../src/things';
import type { Controls } from '../src/types';

const canvas = () => Object.assign(document.createElement('canvas'), { width: 100, height: 100 });
const renderer = () => ({ render() {}, setPixelRatio() {}, setSize() {}, dispose() {}, shadowMap: {}, xr: { addEventListener() {}, removeEventListener() {} } }) as never;

const controls = (): { current: Controls } => ({
  current: { moving: false, time: 0, turned: 0, dragged: 0, pointer: { x: 0, y: 0 }, pokes: 0, poked: 1e6, dial: 0.5, wide: 0, widens: false },
});

let root: ReconcilerRoot<HTMLCanvasElement> | undefined;
beforeAll(() => {
  extend({ Group });
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});
afterEach(() => act(async () => root?.unmount()));

test('STAGE-7 parts beside each other all turn, and a part inside another one turns with it and not once more', async () => {
  const now = controls();
  const parts: Record<string, Group | null> = {};
  const Named = ({ name }: { name: string }) => <group ref={(found) => void (parts[name] = found)} />;
  root = createRoot(canvas());
  await root.configure({ gl: renderer, frameloop: 'never', size: { width: 100, height: 100, top: 0, left: 0 } });
  const store = await act(async () => root!.render(
    <>
      <Turning controls={now} current><Named name="stars" /></Turning>
      <Turning controls={now} current><Turning controls={now} current><Named name="inside" /></Turning></Turning>
      <Turning controls={now} current flipped><Named name="head down" /></Turning>
      <Turning controls={now} current={false}><Named name="another stop" /></Turning>
    </>,
  ));
  now.current.turned = 0.5;
  await act(async () => store.getState().advance(16));

  const turned = (name: string) => {
    let angle = 0;
    for (let around = parts[name]?.parent; around; around = around.parent) angle += around.rotation.y;
    return angle;
  };
  expect(['stars', 'inside', 'head down', 'another stop'].map(turned)).toEqual([0.5, 0.5, -0.5, 0]);
});
