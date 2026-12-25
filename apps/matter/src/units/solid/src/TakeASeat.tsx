'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { CHARGES, judge, ROOM } from './seats';

export function TakeASeat(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="solid"
      controls={[
        { id: 'first', kind: 'dial', min: 0, max: 4, step: 1 },
        { id: 'second', kind: 'dial', min: 0, max: 10, step: 1 },
        { id: 'third', kind: 'dial', min: 0, max: 10, step: 1 },
      ]}
      levels={[
        { id: 'helium', start: { first: 1, second: 1, third: 0 }, uses: ['first', 'second'] },
        { id: 'carbon', start: { first: 4, second: 2, third: 0 }, uses: ['first', 'second'] },
        { id: 'neon', start: { first: 1, second: 7, third: 2 } },
        { id: 'sodium', start: { first: 2, second: 9, third: 0 } },
      ]}
      judge={judge}
      Picture={Rows}
    />
  );
}

const RADII = [84, 150, 216];

function Rows({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const rows = ['first', 'second', 'third'].map((row) => Number(settings[row]));
  const [first, second, third] = rows;
  const charge = CHARGES[level] ?? 0;
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label', { charge, first: first!, second: second!, third: third! })}>
      {RADII.map((radius, row) => {
        const room = ROOM[row]!;
        const electrons = rows[row]!;
        // Who finds no seat stands between the seats, a little outside.
        const seats = Array.from({ length: Math.max(room, electrons) }, (_, i) => {
          const spare = i >= room;
          const turn = ((spare ? i - room + 0.5 : i) / room) * Math.PI * 2 - Math.PI / 2;
          const r = spare ? radius + 26 : radius;
          return { x: 400 + Math.cos(turn) * r * 1.45, y: 250 + Math.sin(turn) * r, taken: i < electrons, spare };
        });
        return (
          <g key={radius}>
            <ellipse cx="400" cy="250" rx={radius * 1.45} ry={radius} fill="none" stroke="#1d4a55" strokeWidth="3" />
            {seats.map(({ x, y, taken, spare }, i) => (
              <circle key={i} cx={x} cy={y} r={taken ? 17 : 14} fill={taken ? (spare ? 'var(--copper)' : verdict === 'won' ? 'var(--mint)' : '#6db7ff') : '#04222b'} stroke={taken ? 'none' : '#3c7680'} strokeWidth="3" style={{ transition: 'fill 0.25s' }} />
            ))}
          </g>
        );
      })}
      <circle cx="400" cy="250" r="44" fill="var(--sand)" />
      <text x="400" y="262" textAnchor="middle" fontSize="36" fontWeight="700" style={{ fill: '#001219' }}>+{charge}</text>
    </svg>
  );
}
