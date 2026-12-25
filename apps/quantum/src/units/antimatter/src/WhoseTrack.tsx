'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import type { Kind, Track, Way } from '../contract';
import { judge, radiiOf, sideOf, TRACKS } from './bend';

export function WhoseTrack(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="antimatter"
      controls={[
        { id: 'kind', kind: 'choice', options: ['electron', 'positron'] },
        { id: 'way', kind: 'choice', options: ['up', 'down'] },
        { id: 'speed', kind: 'dial', min: 2, max: 10, step: 0.5 },
      ]}
      levels={[
        { id: 'speed', start: { kind: 'electron', way: 'up', speed: 3 }, uses: ['speed'] },
        { id: 'twin', start: { kind: 'electron', way: 'up', speed: 9 }, uses: ['kind', 'speed'] },
        { id: 'plate', start: { kind: 'electron', way: 'down', speed: 8 } },
        { id: 'last', start: { kind: 'positron', way: 'down', speed: 9 } },
      ]}
      judge={judge}
      Picture={Chamber}
    />
  );
}

const UNIT = 52;
/** Points along one half of a track, from the middle outwards, until it leaves the picture. */
function half(track: Track, up: boolean, step: number): [number, number][] {
  const radii = radiiOf(track);
  const r = (up ? radii.upper : radii.lower) * UNIT;
  const side = sideOf(track.kind, track.way);
  const points: [number, number][] = [];
  for (let turn = 0; turn < Math.PI * 1.1; turn += step / r) {
    const [x, y] = [400 + side * r * (1 - Math.cos(turn)), 250 + (up ? -1 : 1) * r * Math.sin(turn)];
    if (x < -10 || x > 810 || y < -10 || y > 510) break;
    points.push([x, y]);
  }
  return points;
}
const lineOf = (track: Track) => [...half(track, false, 8).reverse(), ...half(track, true, 8)].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function Chamber({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const head = useId();
  const seen = TRACKS[level] ?? TRACKS['speed']!;
  const mine: Track = { kind: settings['kind'] as Kind, way: settings['way'] as Way, speed: Number(settings['speed']), plate: seen.plate };
  const drops = [...half(seen, true, 9), ...half(seen, false, 9).slice(1)];
  const colour = verdict === 'won' ? 'var(--mint)' : 'var(--copper)';
  // The arrow sits where the particle leaves the middle.
  const [ax, ay] = half(mine, mine.way === 'up', 8)[7] ?? [400, 250];
  const [bx, by] = half(mine, mine.way === 'up', 8)[10] ?? [400, 250];
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <defs>
        <radialGradient id={head}><stop offset="0" stopColor="#0f4650" /><stop offset="1" stopColor="#04222b" /></radialGradient>
      </defs>
      <rect width="800" height="500" fill={`url(#${head})`} />
      {seen.plate && <><rect y="241" width="800" height="18" fill="#5d777c" /><text x="16" y="232" fontSize="24">{t('plate')}</text></>}
      {drops.map(([x, y], i) => <circle key={i} cx={x + Math.sin(i * 12.9) * 2.6} cy={y + Math.sin(i * 7.3) * 2.6} r={3.4 + Math.sin(i * 4.1) * 1.2} fill="#e9f6ee" opacity="0.92" />)}
      <polyline points={lineOf(mine)} fill="none" stroke={colour} strokeWidth="4" strokeDasharray="14 10" />
      <path d="M-13 -9 9 0 -13 9z" fill={colour} transform={`translate(${ax} ${ay}) rotate(${(Math.atan2(by - ay, bx - ax) * 180) / Math.PI}) scale(1.5)`} />
    </svg>
  );
}
