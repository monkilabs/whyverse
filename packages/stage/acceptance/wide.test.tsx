// The wide view, as far as jsdom can tell. The 3D is a stand-in here that says how far the wide view is there,
// as a scene would read it in its next frame. Where the camera stands then is in view.test.ts.
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import { useEffect, useReducer } from 'react';
import { Stage } from '../src';
import type { Controls, SceneFile, StageProps } from '../src/types';
import { widen } from '../src/wide';

jest.mock('../src/StageView', () => ({
  StageView({ controls, stop, onDraw, onReady }: { controls: { current: { wide: number } }; stop: string; onDraw(draw: () => void): void; onReady(stop: string): void }) {
    const [, draw] = useReducer((count: number) => count + 1, 0);
    useEffect(() => onDraw(draw), [onDraw]);
    useEffect(() => onReady(stop), [onReady, stop]);
    return <output>{`wide: ${controls.current.wide}`}</output>;
  },
}));

const can3D = (it: boolean) => {
  Object.assign(globalThis, { WebGL2RenderingContext: class {} });
  HTMLCanvasElement.prototype.getContext = ((kind: string) => (it && kind === 'webgl2' ? { getExtension: () => null } : null)) as never;
};
const load = () => Promise.resolve<SceneFile>({ default: {} });
const stage = (props: Partial<StageProps>) => <Stage load={load} stop="earth" moving={false} label="Picture" still="/earth.webp" {...props} />;

test('STAGE-10 without motion the wide view is there at once and complete, for as long as the page asks for it', async () => {
  can3D(true);
  const page = render(stage({}));
  expect(await screen.findByText('wide: 0')).toBeInTheDocument();
  await act(async () => page.rerender(stage({ wide: true })));
  expect(screen.getByText('wide: 1')).toBeInTheDocument();
  await act(async () => page.rerender(stage({ wide: false })));
  expect(screen.getByText('wide: 0')).toBeInTheDocument();
});

test('STAGE-10 with motion it begins where the camera is, and is complete at once when the motion stops', async () => {
  can3D(true);
  const page = render(stage({ moving: true }));
  await screen.findByText('wide: 0');
  await act(async () => page.rerender(stage({ moving: true, wide: true })));
  expect(screen.getByText('wide: 0')).toBeInTheDocument();
  await act(async () => page.rerender(stage({ wide: true })));
  expect(screen.getByText('wide: 1')).toBeInTheDocument();
});

test('STAGE-10 what nobody sees comes back at once', async () => {
  can3D(true);
  const page = render(stage({ wide: true }));
  await screen.findByText('wide: 1');
  await act(async () => page.rerender(stage({ moving: true, covered: true })));
  expect(screen.getByText('wide: 0')).toBeInTheDocument();
});

test('STAGE-10 with each frame it goes on, takes some seconds, stops at its ends and comes back faster', () => {
  const after = (now: Pick<Controls, 'wide' | 'widens'>, seconds: number) => {
    for (let passed = 0; passed < seconds; passed += 0.05) now.wide = widen(now, 0.05);
    return now.wide;
  };
  const now = { wide: 0, widens: true };
  expect(after(now, 1)).toBeGreaterThan(0.05);
  expect(now.wide).toBeLessThan(0.5);
  expect(after(now, 10)).toBe(1);
  now.widens = false;
  expect(after(now, 1)).toBeLessThan(0.8);
  expect(after(now, 3)).toBe(0);
  expect(after(now, 1)).toBe(0);
});

test('STAGE-10 the page is told whether there is 3D that could show it', async () => {
  can3D(true);
  const onDrawn = jest.fn();
  render(stage({ onDrawn }));
  await screen.findByText('wide: 0');
  await waitFor(() => expect(onDrawn).toHaveBeenLastCalledWith(true));
});

test('STAGE-10 and where there is none, it hears of none', async () => {
  can3D(false);
  const onDrawn = jest.fn();
  await act(async () => void render(stage({ onDrawn })));
  expect(onDrawn).not.toHaveBeenCalledWith(true);
});
