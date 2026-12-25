// What nobody sees isn't drawn. jsdom draws nothing, so the 3D is a stand-in here that says whether it would.
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { Stage } from '../src';
import type { SceneFile, StageProps } from '../src/types';

jest.mock('../src/StageView', () => ({
  StageView({ awake, stop, onReady }: { awake: boolean; stop: string; onReady(stop: string): void }) {
    useEffect(() => onReady(stop), [onReady, stop]);
    return <output>{awake ? 'draws' : 'rests'}</output>;
  },
}));

let tell: (seen: boolean) => void = () => undefined;

beforeAll(() => {
  Object.assign(globalThis, {
    WebGL2RenderingContext: class {},
    IntersectionObserver: class {
      constructor(listener: (entries: { isIntersecting: boolean }[]) => void) {
        tell = (isIntersecting) => act(() => listener([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    },
  });
  HTMLCanvasElement.prototype.getContext = ((kind: string) => (kind === 'webgl2' ? { getExtension: () => null } : null)) as never;
});

const load = () => Promise.resolve<SceneFile>({ default: {} });
const stage = (props: Partial<StageProps>) => <Stage load={load} stop="sun" moving label="Picture" still="/sun.webp" {...props} />;

test('STAGE-8 a picture outside the window or under something isn’t drawn', async () => {
  const page = render(stage({}));
  expect(await screen.findByText('draws')).toBeInTheDocument();
  tell(false);
  expect(screen.getByText('rests')).toBeInTheDocument();
  tell(true);
  expect(screen.getByText('draws')).toBeInTheDocument();
  await act(async () => page.rerender(stage({ covered: true })));
  expect(screen.getByText('rests')).toBeInTheDocument();
  await act(async () => page.rerender(stage({ covered: false })));
  expect(screen.getByText('draws')).toBeInTheDocument();
});
