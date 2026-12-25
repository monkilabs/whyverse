'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge, LIMITS, STEPS } from './limits';

export function WhoFloats(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="floating"
      controls={[{ id: 'kelvin', kind: 'clicks', of: STEPS }]}
      levels={[
        { id: 'all', start: { kelvin: 10 } },
        { id: 'two', start: { kelvin: 2 } },
        { id: 'one', start: { kelvin: 28 } },
        { id: 'warm', start: { kelvin: 77 } },
      ]}
      judge={judge}
      Picture={Pucks}
    />
  );
}

const TONES = { mercury: '#b9c4c4', lead: '#7f8d90', niobium: '#7fb4c8', ceramic: '#3d5a63' } as const;

function Pucks({ settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const format = useFormatter();
  const kelvin = Number(settings['kelvin']);
  return (
    <svg viewBox="0 0 800 460" role="img" aria-label={t('label')}>
      {(['mercury', 'lead', 'niobium', 'ceramic'] as const).map((name, i) => {
        const floats = verdict === null || kelvin <= LIMITS[name];
        const x = 106 + i * 196;
        return (
          <g key={name}>
            <ellipse cx={x} cy="318" rx="80" ry="22" fill="#0b3a45" />
            <path d={`M${x - 80} 284v34a80 22 0 0 0 160 0v-34z`} fill={TONES[name]} opacity="0.75" />
            <ellipse cx={x} cy="284" rx="80" ry="22" fill={TONES[name]} />
            {floats && [0, 1, 2].map((ring) => <ellipse key={ring} cx={x} cy={262 - ring * 20} rx={56 - ring * 9} ry={13 - ring * 2} fill="none" stroke="var(--mint)" strokeWidth="2" opacity={0.6 - ring * 0.12} />)}
            <g className="magnet" data-floats={floats} style={{ transform: `translateY(${floats ? 0 : 86}px)` }}>
              <rect x={x - 38} y="150" width="38" height="36" rx="3" fill="#5fb8a6" />
              <rect x={x} y="150" width="38" height="36" rx="3" fill="#c8553d" />
            </g>
            <text x={x} y="380" textAnchor="middle" fontSize="30">{t(name)}</text>
            {/* What each of them stands is what the visitor finds out, so it comes with the solution. */}
            {verdict === 'won' && <text x={x} y="418" textAnchor="middle" fontSize="30" style={{ fill: 'var(--mint)' }}>{format.number(LIMITS[name])}</text>}
          </g>
        );
      })}
    </svg>
  );
}
