// What a press does on the stage. jsdom draws nothing, so the 3D is a stand-in here that only says
// how many seconds ago the press was, as a scene would read it in its next frame.
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { useEffect, useReducer } from 'react';
import { Stage } from '../src';
import type { SceneFile, StageProps } from '../src/types';

jest.mock('../src/StageView', () => ({
  StageView({ controls, stop, onDraw, onReady }: { controls: { current: { poked: number } }; stop: string; onDraw(draw: () => void): void; onReady(stop: string): void }) {
    const [, draw] = useReducer((count: number) => count + 1, 0);
    useEffect(() => onDraw(draw), [onDraw]);
    useEffect(() => onReady(stop), [onReady, stop]);
    return <output>{controls.current.poked > 1000 ? 'untouched' : `pressed ${controls.current.poked} seconds ago`}</output>;
  },
}));

beforeAll(() => {
  Object.assign(globalThis, { WebGL2RenderingContext: class {} });
  HTMLCanvasElement.prototype.getContext = ((kind: string) => (kind === 'webgl2' ? { getExtension: () => null } : null)) as never;
});

const load = () => Promise.resolve<SceneFile>({ default: {} });
const stage = (props: Partial<StageProps>) => <Stage load={load} stop="sun" moving={false} label="Picture" still="/sun.webp" pokes={0} {...props} />;

test('STAGE-6 without motion a press shows at once what it does, and it stays until the visitor goes to another stop', async () => {
  const page = render(stage({}));
  expect(await screen.findByText('untouched')).toBeInTheDocument();
  for (const pokes of [1, 2]) {
    await act(async () => page.rerender(stage({ pokes })));
    expect(screen.getByText('pressed 1.5 seconds ago')).toBeInTheDocument();
  }
  await act(async () => page.rerender(stage({ pokes: 2, stop: 'moon' })));
  await act(async () => page.rerender(stage({ pokes: 2, stop: 'moon', dial: 0.6 })));
  expect(screen.getByText('untouched')).toBeInTheDocument();
});

test('with motion a press starts at its beginning', async () => {
  const page = render(stage({ moving: true }));
  await screen.findByText('untouched');
  await act(async () => page.rerender(stage({ moving: true, pokes: 1 })));
  expect(screen.getByText('pressed 0 seconds ago')).toBeInTheDocument();
});
