'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { COMPASSES, judge, needleOf } from './field';

export function TurnTheNeedle(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="magnets"
      controls={[{ id: 'turn', kind: 'dial', min: 0, max: 355, step: 5 }]}
      levels={[
        { id: 'above', start: { turn: 90 } },
        { id: 'beside', start: { turn: 90 } },
        { id: 'corner', start: { turn: 0 } },
        { id: 'far', start: { turn: 270 } },
      ]}
      judge={judge}
      Picture={Table}
    />
  );
}

/** From the magnet to the nearest compass, in the picture. */
const REACH = 195;

function Table({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const turn = Number(settings['turn']);
  const { at, wish } = COMPASSES[level]!;
  // The two of them stand around the middle of the picture.
  const [dx, dy] = [(at[0] * REACH) / 2, (at[1] * REACH) / 2];
  const [MX, MY, cx, cy] = [400 - dx, 250 + dy, 400 + dx, 250 - dy];
  const won = verdict === 'won';
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label', { side: t(`sides.${level}`), wish: t(`wishes.${level}`) })}>
      <g transform={`rotate(${turn} ${MX} ${MY})`}>
        <rect x={MX - 26} y={MY - 84} width="52" height="84" rx="4" fill="#d9603f" />
        <rect x={MX - 26} y={MY} width="52" height="84" rx="4" fill="var(--mint)" />
        <text x={MX} y={MY - 46} textAnchor="middle" fontSize="30" fontWeight="700" style={{ fill: '#001219' }}>N</text>
        <text x={MX} y={MY + 66} textAnchor="middle" fontSize="30" fontWeight="700" style={{ fill: '#001219' }}>S</text>
      </g>
      <circle cx={cx} cy={cy} r="62" fill="#04222b" stroke={won ? 'var(--mint)' : 'var(--sand)'} strokeWidth="5" />
      <g transform={`rotate(${wish} ${cx} ${cy})`} stroke="var(--sand)" strokeWidth="4" fill="none" opacity="0.75">
        <line x1={cx} x2={cx} y1={cy + 46} y2={cy - 40} strokeDasharray="8 7" />
        <polyline points={`${cx - 11},${cy - 32} ${cx},${cy - 47} ${cx + 11},${cy - 32}`} />
      </g>
      {verdict !== null && (
        <g className="needle" transform={`rotate(${needleOf(at, turn)} ${cx} ${cy})`}>
          <path d={`M${cx - 11} ${cy}L${cx} ${cy - 50}L${cx + 11} ${cy}Z`} fill="#d9603f" />
          <path d={`M${cx - 11} ${cy}L${cx} ${cy + 50}L${cx + 11} ${cy}Z`} fill="var(--mint)" />
          <circle cx={cx} cy={cy} r="6" fill="#001219" />
        </g>
      )}
    </svg>
  );
}
