'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps, useClock } from '@story';
import type { Scene } from '../contract';
import { judge, MOMENTS } from './timeline';

export function CosmicTimeline(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="big-bang"
      controls={[{ id: 'time', kind: 'dial', min: 0, max: MOMENTS.length - 1, step: 1 }]}
      levels={[
        { id: 'nuclei', start: { time: 0 } },
        { id: 'clear', start: { time: 2 } },
        { id: 'stars', start: { time: 4 } },
        { id: 'home', start: { time: 11 } },
      ]}
      judge={judge}
      Picture={Window}
    />
  );
}

/** The same scattered places on every visit. */
const SPOTS = Array.from({ length: 90 }, (_, i) => ({ x: (i * 0.618034) % 1, y: (i * 0.754878) % 1, k: i }));

const BACK: Record<Scene, string> = {
  soup: '#ffe9c4', nuclei: '#ff9a4a', fog: '#c8501c', clear: '#7a2a14', dark: '#05060d', stars: '#0a0c1e', galaxies: '#001219', sun: '#0a0d1c', today: '#001219',
};

function Window({ settings, moving }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const time = useClock(moving, 2);
  const place = Number(settings['time']);
  const scene = MOMENTS[place] ?? 'soup';
  const wobble = (k: number, wide: number) => ({ dx: Math.sin(time * 2.3 + k * 5) * wide, dy: Math.cos(time * 2.9 + k * 3) * wide });
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={`${t('label')}: ${t(`scenes.${scene}`)}`}>
      <defs>
        <filter id="blur"><feGaussianBlur stdDeviation="16" /></filter>
        <clipPath id="porthole"><circle cx="400" cy="235" r="215" /></clipPath>
      </defs>
      <circle cx="400" cy="235" r="226" fill="none" stroke="#6f9a9b" strokeWidth="14" />
      <g clipPath="url(#porthole)">
        <rect width="800" height="500" fill={BACK[scene]} style={{ transition: 'fill 0.5s' }} />

        {(scene === 'soup' || scene === 'nuclei') &&
          SPOTS.map(({ x, y, k }) => {
            const { dx, dy } = wobble(k, scene === 'soup' ? 26 : 8);
            const [cx, cy] = [185 + x * 430 + dx, 20 + y * 430 + dy];
            const [red, blue] = ['#e0482a', '#2f6fd0'];
            // Every fourth one is helium by now: two of each, stuck together.
            if (scene === 'nuclei' && k % 4 === 0) return <g key={k}>{[[-6, -6, red], [6, -5, blue], [-5, 6, blue], [6, 6, red]].map(([px, py, fill]) => <circle key={`${px}${py}`} cx={cx + Number(px)} cy={cy + Number(py)} r="8" fill={String(fill)} />)}</g>;
            return <circle key={k} cx={cx} cy={cy} r="8" fill={k % 2 ? red : blue} />;
          })}

        {scene === 'fog' && <g filter="url(#blur)">{SPOTS.slice(0, 40).map(({ x, y, k }) => { const { dx, dy } = wobble(k, 14); return <circle key={k} cx={185 + x * 430 + dx} cy={20 + y * 430 + dy} r={34 + (k % 5) * 8} fill={k % 3 ? '#ff9a4a' : '#ffc070'} opacity="0.6" />; })}</g>}

        {scene === 'clear' && (
          <>
            <g filter="url(#blur)">{SPOTS.slice(0, 26).map(({ x, y, k }) => <circle key={k} cx={185 + x * 430} cy={20 + y * 430} r={26 + (k % 5) * 6} fill={k % 2 ? '#ffb05a' : '#a83a1a'} opacity="0.5" />)}</g>
            {/* Light that flies free, in straight lines. */}
            {SPOTS.slice(0, 26).map(({ x, y, k }) => { const run = ((time * 0.35 + k * 0.17) % 1) * 520 - 60; const a = k * 2.4; return <line key={k} x1={400 + (x - 0.5) * 200 + Math.cos(a) * run} y1={235 + (y - 0.5) * 200 + Math.sin(a) * run} x2={400 + (x - 0.5) * 200 + Math.cos(a) * (run + 46)} y2={235 + (y - 0.5) * 200 + Math.sin(a) * (run + 46)} stroke="#fff6dc" strokeWidth="4" strokeLinecap="round" />; })}
          </>
        )}

        {scene === 'dark' && <g filter="url(#blur)">{SPOTS.slice(0, 18).map(({ x, y, k }) => <circle key={k} cx={185 + x * 430} cy={20 + y * 430} r={40 + (k % 5) * 9} fill="#10142a" />)}</g>}

        {scene === 'stars' && (
          <>
            <g filter="url(#blur)">{SPOTS.slice(0, 18).map(({ x, y, k }) => <circle key={k} cx={185 + x * 430} cy={20 + y * 430} r={36 + (k % 5) * 8} fill={k % 2 ? '#1d1a44' : '#2c1638'} />)}</g>
            {SPOTS.slice(0, 11).map(({ x, y, k }) => { const pulse = 1 + 0.16 * Math.sin(time * 3 + k * 2); return <g key={k}><circle cx={215 + x * 370} cy={50 + y * 370} r={30 * pulse} fill="#5a7cff" opacity="0.3" /><circle cx={215 + x * 370} cy={50 + y * 370} r={8 + (k % 3) * 2} fill="#eaf1ff" /></g>; })}
          </>
        )}

        {(scene === 'galaxies' || scene === 'today' || scene === 'sun') &&
          SPOTS.slice(0, scene === 'sun' ? 16 : 34).map(({ x, y, k }) => (
            <g key={k} transform={`translate(${185 + x * 430} ${20 + y * 430}) rotate(${k * 47 + time * 3})`} opacity={scene === 'sun' ? 0.5 : 0.95}>
              <ellipse rx={(scene === 'today' ? 20 : 13) + (k % 4) * 3} ry={5 + (k % 3) * 3} fill={k % 3 ? '#8fb0ff' : '#ffc48a'} opacity="0.45" />
              <circle r={3 + (k % 2)} fill="#fff4dc" />
            </g>
          ))}

        {scene === 'sun' && (
          <>
            <ellipse cx="400" cy="235" rx="180" ry="62" fill="none" stroke="#c89a6a" strokeWidth="34" opacity="0.22" />
            <ellipse cx="400" cy="235" rx="120" ry="40" fill="none" stroke="#e0b888" strokeWidth="20" opacity="0.3" />
            <circle cx="400" cy="235" r="62" fill="#ffb03a" opacity="0.35" />
            <circle cx="400" cy="235" r="40" fill="#ffd56a" />
            <circle cx={400 + Math.cos(time * 0.7) * 150} cy={235 + Math.sin(time * 0.7) * 51} r="13" fill="#6fb0ff" />
          </>
        )}
      </g>
      {/* The way so far. */}
      <line x1="60" x2="740" y1="482" y2="482" stroke="#1d4a55" strokeWidth="4" strokeLinecap="round" />
      {MOMENTS.map((_, i) => <circle key={i} cx={60 + (i / (MOMENTS.length - 1)) * 680} cy="482" r={i === place ? 11 : 6} fill={i === place ? 'var(--mint)' : '#a5bdb8'} />)}
    </svg>
  );
}
