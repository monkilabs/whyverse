'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MinigameFrame, type MinigameLevel } from '@learning';
import type { Aim, Flight, SlingshotGameProps, SlingshotLevel, SlingshotLevelId } from '../contract';
import { LEVELS } from './levels';
import { Play } from './Play';

interface Try {
  aim: Aim;
  flight?: Flight;
}

/** Up and to the right, at a middle power: it wins no level. */
const firstAim = ({ power }: SlingshotLevel): Aim => ({ angle: 60, power: Math.round((power.min + power.max) / 2) });

export function SlingshotGame({ progress, moving }: SlingshotGameProps) {
  const t = useTranslations('story.slingshot');
  // Kept here and not in the play area, which starts afresh with every try.
  const [tries, setTries] = useState<Partial<Record<SlingshotLevelId, Try>>>({});

  const text = ({ id }: SlingshotLevel): MinigameLevel => ({
    id,
    title: t(`level.${id}.title`),
    goal: t(`level.${id}.goal`),
    takeaway: t(`level.${id}.takeaway`),
  });
  const [first, ...rest] = LEVELS;

  return (
    <MinigameFrame
      chapter="solar-system"
      levels={[text(first), ...rest.map(text)]}
      progress={progress}
      labels={{
        start: t('start'),
        levels: t('levels'),
        next: t('next'),
        retry: t('retry'),
        again: t('again'),
        won: t('won'),
        missed: t('missed'),
        finished: t('finished'),
        stars: (stars) => t('stars', { stars }),
      }}
    >
      {({ level: { id }, report }) => {
        const level = LEVELS.find((candidate) => candidate.id === id) ?? first;
        const last = tries[level.id] ?? { aim: firstAim(level) };
        const keep = (change: Partial<Try>) => setTries((all) => ({ ...all, [level.id]: { ...last, ...change } }));
        return (
          <Play
            level={level}
            moving={moving}
            aim={last.aim}
            onAim={(aim) => keep({ aim })}
            before={last.flight}
            onFlight={(flight) => keep({ flight })}
            report={report}
          />
        );
      }}
    </MinigameFrame>
  );
}
