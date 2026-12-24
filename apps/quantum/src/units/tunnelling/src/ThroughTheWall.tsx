'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge, shareOf } from './barrier';

export function ThroughTheWall(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="tunnelling"
      controls={[
        { id: 'thick', kind: 'dial', min: 0.1, max: 1.5, step: 0.05 },
        { id: 'energy', kind: 'dial', min: 0.05, max: 0.95, step: 0.05 },
      ]}
      levels={[
        { id: 'half', start: { thick: 1, energy: 0.5 }, uses: ['thick'] },
        { id: 'energy', start: { thick: 0.4, energy: 0.1 }, uses: ['energy'] },
        { id: 'rare', start: { thick: 0.2, energy: 0.5 } },
      ]}
      judge={judge}
      Picture={Barrier}
    />
  );
}

const WALL = 420;

function Barrier({ settings, tries, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const thick = Number(settings['thick']);
  const energy = Number(settings['energy']);
  const through = verdict === null ? 0 : Math.round(shareOf(thick, energy) * 100);
  const wide = thick * 90;
  const top = 90;
  const floor = 430;
  const level = floor - (floor - top) * energy;
  // The wave: full size before the wall, smaller and smaller inside, what is left of it behind.
  const fade = shareOf(thick, energy) ** 0.5;
  const wave = Array.from({ length: 401 }, (_, i) => {
    const x = i * 2;
    const inside = Math.min(1, Math.max(0, (x - WALL) / wide));
    return `${x},${(level - Math.sin(x * (0.06 + energy * 0.09)) * 34 * fade ** inside).toFixed(1)}`;
  }).join(' ');
  const dots = (count: number, right: boolean) =>
    Array.from({ length: count }, (_, i) => {
      const x = right ? WALL + wide + 34 + (i % 9) * 24 : WALL - 34 - (i % 14) * 24;
      return <circle key={i} className={right ? 'electron-through' : 'electron-back'} style={{ animationDelay: `${(i % 14) * 30}ms` }} cx={x} cy={floor - 14 - Math.floor(i / (right ? 9 : 14)) * 24} r="8" fill={right ? 'var(--copper)' : 'var(--sand)'} />;
    });
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <path d={`M0 ${floor}H800`} stroke="#1d4a55" strokeWidth="4" />
      <rect x={WALL} y={top} width={wide} height={floor - top} fill="var(--mint)" opacity="0.5" />
      <polyline points={wave} fill="none" stroke="var(--sand)" strokeWidth="5" strokeLinejoin="round" opacity={verdict === null ? 1 : 0.35} />
      {verdict !== null && <g key={tries}>{dots(100 - through, false)}{dots(through, true)}</g>}
      <text x="784" y="52" textAnchor="end" fontSize="32" style={{ fill: 'var(--copper)' }}>{verdict === null ? '?' : t('through', { n: through })}</text>
    </svg>
  );
}
