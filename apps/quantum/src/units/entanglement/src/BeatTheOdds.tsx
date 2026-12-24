'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps, useSeen } from '@story';
import { judge, kindOf, LIMIT, pointsOf } from './odds';

export function BeatTheOdds(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="entanglement"
      controls={[{ id: 'angle', kind: 'dial', min: 0, max: 90, step: 2.5 }]}
      levels={[
        { id: 'beat', start: { angle: 0 } },
        { id: 'top', start: { angle: 30 } },
        { id: 'light', start: { angle: 45 } },
      ]}
      judge={judge}
      Picture={Bell}
    />
  );
}

const COLOURS = ['var(--sand)', 'var(--mint)', 'var(--sand)', 'var(--mint)'];
const x = (angle: number) => 430 + (angle / 90) * 330;
/** From 3 points at the top to 0 at the bottom. Fewer than none stay at the bottom. */
const y = (points: number) => 440 - (Math.max(0, points) / 3) * 380;

function Bell({ level, settings, tries, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const angle = Number(settings['angle']);
  const points = pointsOf(kindOf(level), angle);
  const seen = useSeen(tries, { angle, points });
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <g transform="translate(195 270)">
        <circle r="162" fill="#001219" stroke="#1d4a55" strokeWidth="3" />
        {COLOURS.map((colour, i) => (
          <g key={i} className="bell-hand" style={{ transform: `rotate(${angle * i}deg)` }}>
            <path d="M0 0V-138" stroke={colour} strokeWidth={i < 2 ? 12 : 7} strokeLinecap="round" />
            <circle cy="-150" r={i < 2 ? 15 : 10} fill={colour} />
          </g>
        ))}
        <circle r="13" fill="#fff" />
      </g>
      <text x="195" y="60" textAnchor="middle" fontSize="36" style={{ fill: 'var(--copper)' }}>{verdict === null ? '?' : t('points', { n: points })}</text>
      <path d="M430 50V440H770" fill="none" stroke="#1d4a55" strokeWidth="4" strokeLinecap="round" />
      <path d={`M430 ${y(LIMIT)}H770`} stroke="#ca6702" strokeWidth="4" strokeDasharray="10 9" />
      <text x="770" y={y(LIMIT) + 30} textAnchor="end" fontSize="20" style={{ fill: '#ca6702' }}>{t('limit')}</text>
      <path d={`M${x(angle)} 50V440`} stroke="var(--copper)" strokeWidth="3" opacity="0.45" />
      {seen.map((one, i) => <circle key={i} cx={x(one.angle)} cy={y(one.points)} r={i === seen.length - 1 ? 13 : 8} fill="var(--copper)" opacity={i === seen.length - 1 ? 1 : 0.55} />)}
    </svg>
  );
}
