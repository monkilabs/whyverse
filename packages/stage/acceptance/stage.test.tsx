// Acceptance tests for stage.view. They prove what SPEC.md promises, through the
// unit's public interface (../src and ../src/types), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID
// of the requirement it proves.
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Stage } from '../src';
import type { SceneFile, StageProps } from '../src/types';

// jsdom has no WebGL2, so by itself it is a browser that can't draw 3D. The next one says that
// it can, and then breaks as soon as something is really drawn.
const canvas = HTMLCanvasElement.prototype;
const { getContext } = canvas;

function sayItDraws3D() {
  Object.assign(globalThis, { WebGL2RenderingContext: class {} });
  canvas.getContext = ((kind: string) => (kind === 'webgl2' ? { getExtension: () => null, getParameter: () => 0 } : null)) as never;
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'WebGL2RenderingContext');
  canvas.getContext = getContext;
  jest.restoreAllMocks();
});

const scenes: SceneFile = { default: { sun: { Thing: () => null, radius: 1 }, moon: { Thing: () => null, radius: 0.3 } } };
const never = () => new Promise<SceneFile>(() => undefined);

/** A page with a stage and something else on it. */
function Page({ load, onPoke }: Pick<StageProps, 'load' | 'onPoke'>) {
  const [stop, setStop] = useState('sun');
  const [presses, setPresses] = useState(0);
  return (
    <>
      <Stage load={load} stop={stop} moving label={`Picture of the ${stop}`} still={`/stills/${stop}.webp`} pokes={0} onPoke={onPoke} />
      <button onClick={() => setStop('moon')}>To the Moon</button>
      <button onClick={() => setPresses(presses + 1)}>{`Pressed ${presses} times`}</button>
    </>
  );
}

const stage = (stop: string) => screen.getByRole('img', { name: `Picture of the ${stop}` });
/** The picture on the stage. It has no name of its own, as the stage has one. */
const still = (stop: string) => (stage(stop).matches('img') ? stage(stop) : stage(stop).querySelector('img'));
/** Longer than the 3D waits before it starts, when nothing is on its way. */
const wait = (ms = 200) => act(() => new Promise<void>((done) => setTimeout(done, ms)));

async function expectStillPage() {
  expect(still('sun')).toHaveAttribute('src', '/stills/sun.webp');
  expect(still('sun')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Pressed 0 times' }));
  expect(screen.getByRole('button', { name: 'Pressed 1 times' })).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'To the Moon' }));
  expect(still('moon')).toHaveAttribute('src', '/stills/moon.webp');
  expect(still('moon')).toBeVisible();
}

describe('stage.view', () => {
  test('STAGE-1 shows the still picture of the current stop until the 3D is ready, with a text for it', async () => {
    sayItDraws3D();
    const load = jest.fn(never);
    render(<Page load={load} />);
    expect(still('sun')).toBeVisible(); // at once
    await waitFor(() => expect(load).toHaveBeenCalled());
    await expectStillPage();
  });

  test.each([
    ['knows no WebGL 2', () => undefined],
    ['knows WebGL 2 but gets no context', () => {
      sayItDraws3D();
      canvas.getContext = () => null;
    }],
  ])('STAGE-2 a browser that %s keeps the still picture and loads no 3D', async (_case, prepare) => {
    prepare();
    const load = jest.fn(never);
    render(<Page load={load} />);
    await wait();
    await expectStillPage();
    await wait();
    expect(load).not.toHaveBeenCalled();
  });

  test.each<[string, StageProps['load']]>([
    ['can not be loaded', () => Promise.reject(new Error('The network is gone'))],
    ['loads something that throws', () => Promise.resolve({ get default(): never { throw new Error('A broken scene'); } })],
    ['can not be drawn', () => Promise.resolve(scenes)],
  ])('STAGE-3 when the 3D %s, the still picture takes its place and the page goes on working', async (_case, load) => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined); // React tells the developer about it
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    sayItDraws3D();
    const loading = jest.fn(load);
    render(<Page load={loading} />);
    await waitFor(() => expect(loading).toHaveBeenCalled());
    await wait(1000);
    await expectStillPage();
  });

  test('STAGE-4 a press on the picture counts as a press, with a mouse and with a finger', async () => {
    const onPoke = jest.fn();
    render(<Page load={never} onPoke={onPoke} />);
    await userEvent.click(stage('sun'));
    expect(onPoke).toHaveBeenCalledTimes(1);
    await userEvent.pointer({ keys: '[TouchA]', target: stage('sun') });
    expect(onPoke).toHaveBeenCalledTimes(2);
  });

  test('STAGE-4 a drag does not count as a press, and the next press does again', async () => {
    const onPoke = jest.fn();
    render(<Page load={never} onPoke={onPoke} />);
    const at = (clientX: number) => ({ clientX, clientY: 100, button: 0, pointerId: 1, isPrimary: true });
    const drag = (...way: [number, ...number[]]) => {
      fireEvent.pointerDown(stage('sun'), at(way[0]));
      for (const x of way) fireEvent.pointerMove(stage('sun'), at(x));
      fireEvent.pointerUp(stage('sun'), at(way.at(-1) ?? 0));
      fireEvent.click(stage('sun'), at(way.at(-1) ?? 0)); // a browser sends one after a drag too
    };
    drag(100, 130, 180, 240);
    expect(onPoke).not.toHaveBeenCalled();
    drag(100, 180, 100); // back to where it began: still a drag
    expect(onPoke).not.toHaveBeenCalled();
    await userEvent.click(stage('sun'));
    expect(onPoke).toHaveBeenCalledTimes(1);
  });
});
