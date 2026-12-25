'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge, SHEETS, sheetsAfter } from './pulls';

export function HowManyPulls(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="thin"
      controls={[{ id: 'pulls', kind: 'dial', min: 0, max: 30, step: 1 }]}
      levels={[
        { id: 'flake', start: { pulls: 8 } },
        { id: 'speck', start: { pulls: 25 } },
        { id: 'line', start: { pulls: 5 } },
        { id: 'lead', start: { pulls: 30 } },
      ]}
      judge={judge}
      Picture={Stack}
    />
  );
}

function Stack({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const sheets = SHEETS[level]!;
  const left = verdict === null ? sheets : sheetsAfter(sheets, Number(settings['pulls']));
  // As high as the number has digits, or three million sheets would never fit.
  const high = 10 + Math.log2(left) * 11;
  const lines = Math.min(left, 34);
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <g className="tape" style={{ transform: `translateY(${-high / 2}px)` }}>
        <path d="M150 250h500v-16h-500z" fill="var(--sand)" opacity="0.5" />
        <path d="M150 234q-46 2-60-52" fill="none" stroke="var(--sand)" strokeOpacity="0.5" strokeWidth="14" />
      </g>
      <g className="tape" style={{ transform: `translateY(${high / 2}px)` }}>
        <path d="M150 250h500v16h-500z" fill="var(--sand)" opacity="0.5" />
        <path d="M650 266q46-2 60 52" fill="none" stroke="var(--sand)" strokeOpacity="0.5" strokeWidth="14" />
      </g>
      {Array.from({ length: lines }, (_, i) => {
        const y = lines === 1 ? 250 : 250 - high / 2 + 4 + ((high - 8) * i) / (lines - 1);
        return <line key={i} x1={196 + Math.sin(i * 7.3) * 8} x2={604 + Math.sin(i * 4.1) * 8} y1={y} y2={y} stroke={left === 1 ? 'var(--mint)' : '#8fa9ad'} strokeWidth={left === 1 ? 5 : Math.min(4, (high / lines) * 0.62)} strokeDasharray={left === 1 ? '2 12' : undefined} strokeLinecap="round" />;
      })}
      <text x="400" y="462" textAnchor="middle" fontSize="34" style={{ fill: left === 1 ? 'var(--mint)' : undefined }}>{t('sheets', { n: left })}</text>
    </svg>
  );
}
