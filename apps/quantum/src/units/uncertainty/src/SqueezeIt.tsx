'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps, useClock } from '@story';
import { blurOf, GATES, judge } from './squeeze';

export function SqueezeIt(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="uncertainty"
      controls={[
        { id: 'width', kind: 'dial', min: 0.1, max: 3, step: 0.1 },
        { id: 'mass', kind: 'clicks', of: [1, 2, 5, 10, 20] },
      ]}
      levels={[
        { id: 'narrow', start: { width: 2, mass: 1 }, uses: ['width'] },
        { id: 'steady', start: { width: 0.5, mass: 1 }, uses: ['width'] },
        { id: 'both', start: { width: 2.5, mass: 1 }, uses: ['width'] },
        { id: 'heavy', start: { width: 1, mass: 1 } },
      ]}
      judge={judge}
      Picture={Track}
    />
  );
}

/** Dots of a cloud, thickest in the middle. The same every time. */
const DOTS = Array.from({ length: 220 }, (_, i) => {
  const far = Math.sqrt(-2 * Math.log(1 - ((i * 0.754878 + 0.3) % 1) * 0.985)) / 2;
  const angle = i * 2.39996;
  return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, i };
});
/** A blur on the page. Small ones stay visible, large ones fit. */
const long = (blur: number) => 100 * Math.min(3.2, blur) ** 0.75;

function Track({ level, settings, moving, tries, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const time = useClock(moving);
  const gates = GATES[level] ?? { place: null, speed: null };
  const width = Number(settings['width']);
  const mass = Number(settings['mass']);
  const blur = blurOf(width, mass);
  const tall = Math.max(16, long(width));
  const wall = (x: number, limit: number | null, colour: string) => {
    if (limit === null) return null;
    const half = long(limit) * 0.62;
    return <path d={`M${x} 20V${160 - half}M${x} ${160 + half}V300`} stroke={colour} strokeWidth="22" strokeLinecap="round" />;
  };
  // Before the check, the visitor compares the cloud with the gates. After it, the bars show how much was missing.
  const bar = (y: number, name: string, value: number, gate: number | null, colour: string) => {
    const limit = verdict === null ? null : gate;
    return (
    <g transform={`translate(40 ${y})`}>
      <text fontSize="22" style={{ fill: 'var(--muted)' }}>{name}</text>
      <rect y="12" width="720" height="20" rx="10" fill="#05222b" />
      <rect y="12" width={Math.max(6, long(value) * 3)} height="20" rx="10" fill={limit !== null && value > limit + 1e-9 ? '#ca6702' : colour} />
      {limit !== null && <path d={`M${long(limit) * 3} 4V40`} className="blur-limit" stroke="#fff" strokeWidth="5" strokeLinecap="round" />}
    </g>
    );
  };
  const flies = verdict === null ? '' : verdict === 'won' ? 'cloud-through' : verdict === 'fast' ? 'cloud-second' : 'cloud-first';
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      {wall(360, gates.place, 'var(--sand)')}
      {wall(560, gates.speed, 'var(--mint)')}
      <g key={tries} className={flies}>
        <g transform="translate(150 160)">
          {DOTS.map(({ x, y, i }) => {
            // Each dot trembles: the more, the less sure the speed is.
            const shake = Math.min(22, blur * 9);
            return <circle key={i} cx={x * tall + Math.sin(time * 5 + i * 1.7) * shake * 0.5} cy={y * tall + Math.cos(time * 5.6 + i * 2.3) * shake * 0.5} r={Math.min(6, 2.6 + mass * 0.12)} fill={i % 3 ? 'var(--mint)' : 'var(--sand)'} opacity="0.8" />;
          })}
        </g>
      </g>
      {bar(358, t('place'), width, gates.place, 'var(--sand)')}
      {bar(434, t('speed'), blur, gates.speed, 'var(--mint)')}
    </svg>
  );
}
