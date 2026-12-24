'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps, useSeen } from '@story';
import { chanceAfter, DOORS, judge } from './search';

const MOST = 12;

export function FindTheDoor(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="machines"
      controls={[{ id: 'rounds', kind: 'dial', min: 0, max: MOST, step: 1 }]}
      levels={[
        { id: 'four', start: { rounds: 0 } },
        { id: 'sixteen', start: { rounds: 0 } },
        { id: 'sixty', start: { rounds: 0 } },
      ]}
      judge={judge}
      Picture={Doors}
    />
  );
}

const x = (rounds: number) => 500 + (rounds / MOST) * 260;
const y = (chance: number) => 420 - chance * 330;

function Doors({ level, settings, tries, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const doors = DOORS[level] ?? 4;
  const rounds = Number(settings['rounds']);
  const chance = chanceAfter(doors, rounds);
  const seen = useSeen(tries, { rounds, chance });
  const across = Math.sqrt(doors);
  const size = 400 / across;
  const right = Math.floor(doors * 0.62);
  const known = verdict !== null;
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      {Array.from({ length: doors }, (_, i) => {
        const mine = i === right;
        // What is not at the right door is shared by all others.
        const light = known ? (mine ? chance : (1 - chance) / (doors - 1)) : 1 / doors;
        const [w, h] = [size * 0.62, size * 0.8];
        return (
          <g key={i} transform={`translate(${40 + (i % across) * size + size * 0.19} ${48 + Math.floor(i / across) * size + size * 0.1})`}>
            <path d={`M0 ${h}V${w * 0.5}A${w * 0.5} ${w * 0.5} 0 0 1 ${w} ${w * 0.5}V${h}Z`} fill="#05222b" stroke="var(--mint)" strokeOpacity="0.5" strokeWidth={Math.max(1.5, size * 0.03)} />
            <path d={`M0 ${h}V${w * 0.5}A${w * 0.5} ${w * 0.5} 0 0 1 ${w} ${w * 0.5}V${h}Z`} fill="var(--sand)" className="door-light" opacity={Math.min(1, light ** 0.7 * 1.1)} />
            <circle cx={w * 0.78} cy={h * 0.62} r={w * 0.07} fill="#fff" opacity="0.8" />
            {mine && verdict === 'won' && <path transform={`translate(${w / 2} ${h * 0.6}) scale(${size / 100})`} d="M0-26 7-8 26-8 11 4 17 23 0 12-17 23-11 4-26-8-7-8Z" fill="#fff" />}
          </g>
        );
      })}
      <path d="M500 80V420H772" fill="none" stroke="#1d4a55" strokeWidth="4" strokeLinecap="round" />
      <text x="500" y="58" fontSize="20" style={{ fill: 'var(--muted)' }}>{t('sure')}</text>
      <text x="772" y="452" textAnchor="end" fontSize="20" style={{ fill: 'var(--muted)' }}>{t('rounds')}</text>
      <path d={`M${x(rounds)} 80V420`} stroke="var(--copper)" strokeWidth="3" opacity="0.45" />
      {seen.map((one, i) => <circle key={i} cx={x(one.rounds)} cy={y(one.chance)} r={i === seen.length - 1 ? 12 : 8} fill="var(--copper)" opacity={i === seen.length - 1 ? 1 : 0.55} />)}
      <text x="772" y="58" textAnchor="end" fontSize="32" style={{ fill: 'var(--copper)' }}>{known ? t('chance', { n: chance }) : '?'}</text>
    </svg>
  );
}
