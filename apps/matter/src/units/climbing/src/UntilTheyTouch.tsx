'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge, MASSES, waveOf } from './waves';

export function UntilTheyTouch(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="climbing"
      controls={[
        { id: 'kelvin', kind: 'dial', min: 0.1, max: 6, step: 0.1 },
        { id: 'gap', kind: 'dial', min: 1, max: 5, step: 0.2 },
      ]}
      levels={[
        { id: 'cool', start: { kelvin: 6, gap: 2 }, uses: ['kelvin'] },
        { id: 'crowd', start: { kelvin: 1, gap: 5 }, uses: ['gap'] },
        { id: 'heavy', start: { kelvin: 3, gap: 2 }, uses: ['kelvin'] },
        { id: 'both', start: { kelvin: 4, gap: 4 } },
      ]}
      judge={judge}
      Picture={Atoms}
    />
  );
}

/** One atom of helium, in the picture. */
const UNIT = 62;

function Atoms({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const glow = useId();
  const gap = Number(settings['gap']) * UNIT;
  const radius = Math.min(420, (waveOf(Number(settings['kelvin']), MASSES[level]!) * UNIT) / 2);
  const columns = Math.ceil(420 / gap), rows = Math.ceil(270 / (gap * 0.866));
  const places: [number, number][] = [];
  for (let j = -rows; j <= rows; j++) for (let i = -columns - 1; i <= columns; i++) places.push([400 + (i + (j % 2 ? 0.5 : 0)) * gap, 250 + j * gap * 0.866]);
  const colour = verdict === 'won' ? 'var(--mint)' : '#6db7ff';
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <defs><radialGradient id={glow}><stop offset="0" stopColor={colour} stopOpacity="0.5" /><stop offset="1" stopColor={colour} stopOpacity="0.1" /></radialGradient></defs>
      <rect width="800" height="500" fill="#04222b" />
      {places.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={radius} fill={`url(#${glow})`} stroke={colour} strokeWidth="2.5" />)}
      {places.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="7" fill="var(--sand)" />)}
    </svg>
  );
}
