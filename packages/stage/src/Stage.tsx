'use client';

import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { START, type Controls, type StageProps } from './types';

/** Whatever breaks in the 3D part, the still picture stays. */
class KeepStill extends Component<{ onError(): void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown) {
    console.warn('The 3D scene stopped, a still picture takes its place.', error);
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function canDraw3D(): boolean {
  if (typeof WebGL2RenderingContext === 'undefined') return false;
  const context = document.createElement('canvas').getContext('webgl2');
  // Browsers allow only a few at once: give this one back.
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

/** Seconds since a press that never came. */
const UNTOUCHED = 1e6;
const HALFWAY = 1.5;

/** A finger or a mouse that moved less than this has pressed, not dragged. */
const PRESS_PIXELS = 6;

export function Stage({ load, stop, moving, covered = false, label, still, dial = 0.5, pokes = 0, onPoke, wide = false, onDrawn }: StageProps) {
  const frame = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls>({ moving, time: START, turned: 0, dragged: 0, pointer: { x: 0, y: 0 }, pokes, poked: UNTOUCHED, dial, wide: 0, widens: false });
  const draw = useRef<() => void>(() => undefined);
  const [mode, setMode] = useState<'still' | 'loading' | '3d'>('still');
  /** The stop whose thing has been drawn. It lags behind `stop` while the next one loads. */
  const [drawn, setDrawn] = useState<string>();
  const [awake, setAwake] = useState(true);

  // Three.js is large. It loads after the page can be read.
  const Scene = useMemo(
    () =>
      lazy(async () => {
        const [{ default: scenes, backdrop = 'stars' }, { StageView }] = await Promise.all([load(), import('./StageView')]);
        return { default: (props: Omit<Parameters<typeof StageView>[0], 'scenes' | 'backdrop'>) => <StageView {...props} scenes={scenes} backdrop={backdrop} /> };
      }),
    [load],
  );

  useEffect(() => {
    if (canDraw3D()) setMode('loading');
  }, []);

  useEffect(() => {
    const now = controls.current;
    now.moving = moving;
    now.dial = dial;
    if (pokes !== now.pokes) {
      now.pokes = pokes;
      // Without motion a press shows the middle of what would happen. It stays, as the words beside it do.
      now.poked = moving ? 0 : HALFWAY;
    }
    now.widens = wide;
    // Without motion there is no way there. And nobody sees the way back of a picture that is covered.
    if (!moving || (covered && !wide)) now.wide = wide ? 1 : 0;
    draw.current();
  }, [moving, covered, dial, pokes, stop, wide]);

  // A new stop starts untouched.
  useEffect(() => {
    controls.current.poked = UNTOUCHED;
  }, [stop]);

  useEffect(() => {
    if (!frame.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setAwake(entry?.isIntersecting ?? true));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const look = (event: globalThis.PointerEvent) => {
      controls.current.pointer = { x: (event.clientX / innerWidth) * 2 - 1, y: (event.clientY / innerHeight) * 2 - 1 };
    };
    addEventListener('pointermove', look, { passive: true });
    return () => removeEventListener('pointermove', look);
  }, []);

  useEffect(() => onDrawn?.(mode === '3d'), [mode, onDrawn]);

  const giveUp = useCallback(() => setMode('still'), []);
  const ready = useCallback((shown: string) => {
    setMode('3d');
    setDrawn(shown);
  }, []);
  const takeDraw = useCallback((drawOne: () => void) => {
    draw.current = drawOne;
  }, []);

  const hand = useRef<{ x: number; travelled: number } | null>(null);
  const turn = (event: PointerEvent<HTMLDivElement>) => {
    if (!hand.current) return;
    const by = event.clientX - hand.current.x;
    hand.current = { x: event.clientX, travelled: hand.current.travelled + Math.abs(by) };
    controls.current.dragged += by * 0.006;
    draw.current();
  };
  const letGo = () => {
    if (hand.current && hand.current.travelled < PRESS_PIXELS) onPoke?.();
    hand.current = null;
  };

  return (
    <div
      ref={frame}
      className="stage"
      data-mode={mode}
      data-drawn={mode === '3d' ? drawn : undefined}
      role="img"
      aria-label={label}
      onPointerDown={(event) => {
        hand.current = { x: event.clientX, travelled: 0 };
      }}
      onPointerMove={turn}
      onPointerUp={letGo}
      onPointerCancel={() => {
        hand.current = null;
      }}
      onPointerLeave={() => {
        hand.current = null;
      }}
    >
      <img className="stage-still" src={still} alt="" />
      {mode !== 'still' && (
        <KeepStill onError={giveUp}>
          <Suspense fallback={null}>
            <div className="stage-canvas">
              <Scene stop={stop} moving={moving} awake={awake && !covered} controls={controls} onReady={ready} onDraw={takeDraw} onLost={giveUp} />
            </div>
          </Suspense>
        </KeepStill>
      )}
    </div>
  );
}
