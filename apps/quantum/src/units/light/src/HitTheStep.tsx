'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { FREE, judge, jumpOf, LEVELS, STEPS } from './ladder';

export function HitTheStep(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="light"
      controls={[{ id: 'energy', kind: 'dial', min: 0.5, max: 15, step: 0.1 }]}
      levels={[
        { id: 'first', start: { energy: 7 } },
        { id: 'two', start: { energy: 7 } },
        { id: 'red', start: { energy: 7 } },
        { id: 'out', start: { energy: 7 } },
      ]}
      judge={judge}
      Picture={Ladder}
    />
  );
}

const y = (energy: number) => 450 - (energy / FREE) * 375;
/** Red for little energy, violet for much. What nobody can see stays violet. */
const tint = (energy: number) => `hsl(${Math.round(Math.min(280, Math.max(0, (energy - 1.6) * 175)))} 95% 68%)`;

function Ladder({ level: id, settings, tries, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const { from } = LEVELS[id] ?? { from: 1 };
  const energy = Number(settings['energy']);
  const jump = verdict === null ? null : jumpOf(from, energy);
  const start = y(STEPS[from - 1] ?? 0);
  const at = jump === 'free' ? 20 : jump === null ? start : y(STEPS[jump - 1] ?? 0);
  // A short train of waves: the more energy, the shorter its waves.
  const wave = Array.from({ length: 121 }, (_, i) => {
    const x = i - 60;
    return `${x * 1.5},${(Math.sin(x * (0.12 + energy * 0.045)) * 24 * Math.exp(-((x / 30) ** 2))).toFixed(1)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <rect x="250" width="360" height={y(FREE)} fill="var(--mint)" opacity="0.13" />
      <text x="430" y="40" textAnchor="middle" fontSize="24" style={{ fill: 'var(--mint)' }}>{t('free')}</text>
      {[...STEPS, FREE].map((high, i) => {
        const last = i === STEPS.length;
        // The upper steps are close together, so their labels take turns.
        const right = i % 2 === 1 || last ? 716 : 630;
        return (
          <g key={high}>
            <path d={`M250 ${y(high)}H610`} stroke={last ? 'var(--mint)' : 'var(--sand)'} strokeWidth={last ? 3 : 6} strokeDasharray={last ? '4 9' : undefined} strokeLinecap="round" />
            {i < 3 && <text x="222" y={y(high) + 9} textAnchor="end" fontSize="28">{i + 1}</text>}
            {/* How deep the step lies below freedom. How much a jump takes, the visitor works out. */}
            <text x={right} y={y(high) + (last ? 0 : 9)} fontSize="24" style={{ fill: last ? 'var(--mint)' : 'var(--text)' }}>{t('energy', { n: Number((high - FREE).toFixed(1)) })}</text>
          </g>
        );
      })}
      <g key={tries} className="ladder-electron" style={{ transform: `translate(430px, ${at}px)` }}>
        <circle r="30" fill="#e9d8a6" opacity="0.22" />
        <circle r="16" fill="#e9d8a6" />
      </g>
      <g className={verdict === null ? undefined : jump === null ? 'photon-past' : 'photon-hit'} style={{ transform: `translate(110px, ${start}px)` }} key={`photon ${tries}`}>
        <polyline points={wave} fill="none" stroke={tint(energy)} strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
