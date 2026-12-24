'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@ui';
import { useProgress } from '../../progress/src/useProgress';
import type { LevelResult, MinigameFrameProps, MinigameLevel } from '../contract';

type Phase = { name: 'ready' } | { name: 'playing' } | { name: 'ended'; result: LevelResult };

export function MinigameFrame({ chapter, levels, progress, labels, children }: MinigameFrameProps) {
  // A string, so that the snapshot only changes when some stars do.
  const allStars = useProgress(
    progress,
    (p) => levels.map((level) => p.starsFor({ chapter, level: level.id })).join(''),
    '0'.repeat(levels.length),
  );
  const starsAt = (index: number) => Number(allStars[index] ?? 0);

  // Null until the visitor picks one. Until then it follows their progress,
  // which the browser knows only after the page has loaded.
  const [chosen, setChosen] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: 'ready' });
  const [attempt, setAttempt] = useState(1);
  /** The button that goes on from here. */
  const onward = useRef<HTMLButtonElement>(null);
  // The button a visitor pressed is gone after the press, and focus with it.
  const moveFocus = useRef(false);
  const titleId = useId();

  const open = chosen ?? Math.max(0, allStars.indexOf('0'));
  const level: MinigameLevel = levels[open] ?? levels[0];

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    onward.current?.focus();
  }, [phase]);

  const go = (index: number, next: Phase, nextAttempt = 1) => {
    setChosen(index);
    setAttempt(nextAttempt);
    setPhase(next);
  };

  const report = (result: LevelResult) => {
    // Hold the level: recording it would otherwise move on to the next unfinished one.
    setChosen(open);
    moveFocus.current = true;
    setPhase({ name: 'ended', result });
    if (result.outcome === 'won') progress.record({ chapter, level: level.id }, result.stars);
  };

  const next = () => {
    moveFocus.current = true;
    go(open + 1, { name: 'ready' });
  };

  const won = phase.name === 'ended' && phase.result.outcome === 'won';
  const last = open === levels.length - 1;

  return (
    <div className="minigame">
      <nav aria-label={labels.levels} className="minigame-levels">
        <ol>
          {levels.map((item, index) => {
            const stars = starsAt(index);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={index === open ? 'true' : undefined}
                  onClick={() => go(index, { name: 'ready' })}
                >
                  <span className="minigame-level-title">{item.title}</span>
                  {(stars === 1 || stars === 2 || stars === 3) && (
                    <span className="minigame-level-stars">
                      <span className="visually-hidden">{labels.stars(stars)}</span>
                      <span aria-hidden="true">{'★'.repeat(stars)}</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <section aria-labelledby={titleId} className="minigame-stage">
        <h3 id={titleId}>{level.title}</h3>
        <p className="minigame-goal">{level.goal}</p>

        {phase.name === 'ready' && (
          <Button ref={onward} onClick={() => go(open, { name: 'playing' })}>
            {labels.start}
          </Button>
        )}

        {phase.name !== 'ready' && (
          <div className="minigame-play" inert={phase.name === 'ended'}>
            {/* The key gives every try a play area of its own. */}
            <PlayAreaSlot key={`${level.id}:${attempt}`}>{children({ level, attempt, report })}</PlayAreaSlot>
          </div>
        )}

        {/* Always in the page: a screen reader announces only what changes inside it. */}
        <div role="status" className="minigame-result">
          {phase.name === 'ended' &&
            (phase.result.outcome === 'won' ? (
              <>
                <p className="minigame-verdict">{labels.won}</p>
                <p className="minigame-stars">
                  <span aria-hidden="true">
                    {'★'.repeat(phase.result.stars)}
                    <span className="minigame-stars-missing">{'★'.repeat(3 - phase.result.stars)}</span>
                  </span>
                  <span className="visually-hidden">{labels.stars(phase.result.stars)}</span>
                </p>
                <p>{level.takeaway}</p>
                {last && <p className="minigame-finished">{labels.finished}</p>}
              </>
            ) : (
              <>
                <p className="minigame-verdict">{labels.missed}</p>
                <p>{phase.result.reason}</p>
              </>
            ))}
        </div>

        {phase.name === 'ended' && (
          <div className="minigame-onward">
            {won && !last && (
              <Button ref={onward} onClick={() => next()}>
                {labels.next}
              </Button>
            )}
            <Button
              variant={won && !last ? 'secondary' : 'primary'}
              ref={won && !last ? undefined : onward}
              onClick={() => go(open, { name: 'playing' }, attempt + 1)}
            >
              {won ? labels.again : labels.retry}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}

function PlayAreaSlot({ children }: { children: React.ReactNode }) {
  return children;
}
