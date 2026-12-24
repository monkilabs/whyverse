'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps, useClock } from '@story';
import { judge, LEVELS, speedAt } from './curve';

export function DarkMatterPuzzle(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="matter"
      controls={[
        { id: 'stars', kind: 'dial', min: 0, max: 100, step: 1 },
        { id: 'dark', kind: 'dial', min: 0, max: 100, step: 1 },
      ]}
      levels={[
        { id: 'naive', start: { stars: 20, dark: 0 }, uses: ['stars'] },
        { id: 'flat', start: { stars: 55, dark: 0 } },
        { id: 'dwarf', start: { stars: 50, dark: 0 } },
        { id: 'bright', start: { stars: 40, dark: 20 } },
      ]}
      judge={judge}
      Picture={Diagram}
    />
  );
}

const TOP = 262;
const LOW = 478;
const FASTEST = 21;

function Diagram({ level: id, settings, moving }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const level = LEVELS[id] ?? LEVELS['flat']!;
  const mix = { stars: Number(settings['stars']), dark: Number(settings['dark']) };
  const time = useClock(moving, 3);
  const stars = useMemo(
    () => Array.from({ length: 260 }, (_, i) => ({ out: 0.06 + 0.94 * ((i * 0.618) % 1) ** 0.8, start: (i * i * 0.7) % 6.283, big: i % 11 === 0, key: i })),
    [],
  );
  const x = (out: number) => 50 + (out / level.seen) * 730;
  const y = (speed: number) => LOW - (speed / FASTEST) * (LOW - TOP);
  const line = Array.from({ length: 101 }, (_, i) => `${x((i / 100) * level.seen).toFixed(1)},${y(speedAt(mix, (i / 100) * level.seen)).toFixed(1)}`).join(' ');
  const dots = Array.from({ length: 24 }, (_, i) => {
    const out = ((i + 0.7) / 24) * level.seen;
    // No measurement is perfect. The same ones on every visit.
    return { out, speed: speedAt(level, out) * (1 + Math.sin(i * 12.9) * 0.018) };
  });
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <ellipse cx="400" cy="120" rx={300} ry={112} fill="#0a9396" opacity={(mix.dark / 100) * 0.42} />
      <ellipse cx="400" cy="120" rx={210} ry={78} fill="#0a9396" opacity={(mix.dark / 100) * 0.35} />
      <circle cx="400" cy="120" r="26" fill="#ffe2b0" opacity={0.25 + (mix.stars / 100) * 0.7} />
      {stars.map(({ out, start, big, key }) => {
        const angle = start + (time * speedAt(mix, out) * 0.022) / out;
        return <circle key={key} cx={400 + Math.cos(angle) * out * 270} cy={120 + Math.sin(angle) * out * 92} r={big ? 3 : 1.7} fill={big ? '#fff' : '#a8c4ff'} opacity={0.2 + (mix.stars / 100) * 0.8} />;
      })}
      <rect x="0" y={TOP - 16} width="800" height={500 - TOP + 16} fill="#001219" />
      <path d={`M50 ${TOP}V${LOW}H785`} fill="none" stroke="#2b6370" strokeWidth="2" />
      {dots.map(({ out, speed }) => <circle key={out} cx={x(out)} cy={y(speed)} r="6" fill="#fff" />)}
      <polyline points={line} fill="none" stroke="var(--mint)" strokeWidth="4.5" strokeLinejoin="round" />
      <text x="64" y={TOP + 12} fontSize="19" style={{ fill: 'var(--muted)' }}>{t('speed')}</text>
      <text x="780" y={LOW - 12} fontSize="19" textAnchor="end" style={{ fill: 'var(--muted)' }}>{t('out')}</text>
    </svg>
  );
}
