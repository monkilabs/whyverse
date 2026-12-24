'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps, useClock } from '@story';
import { brightness, DAYS, judge, LEVELS, measure } from './hunter';

export function PlanetHunter(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="exoplanets"
      controls={[
        { id: 'size', kind: 'dial', min: 0.5, max: 15, step: 0.1 },
        { id: 'orbit', kind: 'dial', min: 1, max: 12, step: 0.1 },
      ]}
      levels={[
        { id: 'big', start: { size: 4, orbit: 4 }, uses: ['size'] },
        { id: 'rhythm', start: { size: 9, orbit: 3 }, uses: ['orbit'] },
        { id: 'both', start: { size: 9, orbit: 6 } },
        { id: 'earth', start: { size: 3, orbit: 3 } },
      ]}
      judge={judge}
      Picture={Telescope}
    />
  );
}

const WIDTH = 800;
const TOP = 292;
const HEIGHT = 170;

function Telescope({ level: id, settings, moving }: PictureProps) {
  const t = useTranslations('story.game.picture');
  // Half a day per second. Standing still, the planet is just in front of its star.
  const time = useClock(moving, Number(settings['orbit']) * 0.8);
  const level = LEVELS[id] ?? LEVELS['big']!;
  const planet = { size: Number(settings['size']), orbit: Number(settings['orbit']) };
  const dots = useMemo(() => measure(id), [id]);
  // The level's own dip fills a bit more than half of the diagram.
  const deep = (level.size / (level.star * 109)) ** 2 * 1.75;
  const y = (light: number) => TOP + Math.min(1.12, (1 - light) / deep + 0.12) * HEIGHT;
  const x = (day: number) => (day / DAYS) * WIDTH;
  const line = Array.from({ length: 801 }, (_, i) => `${x((i / 800) * DAYS).toFixed(1)},${y(brightness(planet, level.star, (i / 800) * DAYS)).toFixed(1)}`).join(' ');

  const day = (time * 0.5) % DAYS;
  const turn = ((day / planet.orbit - 0.4) % 1) * Math.PI * 2;
  const star = 92;
  const small = Math.max(2.5, (planet.size / (level.star * 109)) * star);
  const front = Math.cos(turn) > 0;
  const body = <circle cx={400 + Math.sin(turn) * 300} cy={138 + Math.cos(turn) * 14} r={small} fill={front ? '#001219' : '#6f9a9b'} stroke="#a5bdb8" strokeWidth={1.2} />;
  const colour = level.star < 0.3 ? '#ff7a4d' : level.star < 0.8 ? '#ffb45e' : '#ffe08a';

  return (
    <svg viewBox={`0 0 ${WIDTH} 500`} role="img" aria-label={t('label')}>
      <ellipse cx="400" cy="138" rx="300" ry="14" fill="none" stroke="#1d4a55" strokeDasharray="3 9" />
      {!front && body}
      <circle cx="400" cy="138" r={star * 1.25} fill={colour} opacity="0.16" />
      <circle cx="400" cy="138" r={star} fill={colour} opacity={0.35 + 0.65 * Math.max(0, 1 - ((1 - brightness(planet, level.star, day)) / deep) * 0.6)} />
      {front && body}

      <rect x="0" y={TOP - 14} width={WIDTH} height={HEIGHT + 36} fill="#001219" />
      {dots.map((dot) => <circle key={dot.day} cx={x(dot.day)} cy={y(dot.light)} r="2.6" fill="#fff" opacity="0.75" />)}
      <polyline points={line} fill="none" stroke="var(--mint)" strokeWidth="3.5" strokeLinejoin="round" />
      <line x1={x(day)} x2={x(day)} y1={TOP - 14} y2={TOP + HEIGHT + 22} stroke="var(--copper)" strokeWidth="2" opacity="0.7" />
      <text x="14" y={TOP - 24} fontSize="19" style={{ fill: 'var(--muted)' }}>{t('bright')}</text>
      <text x="786" y={TOP - 24} fontSize="19" textAnchor="end" style={{ fill: 'var(--muted)' }}>{t('days')}</text>
    </svg>
  );
}
