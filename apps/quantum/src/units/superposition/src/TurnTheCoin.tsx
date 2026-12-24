'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { chanceOf, judge, TURNS } from './turns';

export function TurnTheCoin(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="superposition"
      controls={[
        { id: 'turn', kind: 'clicks', of: TURNS },
        { id: 'times', kind: 'dial', min: 1, max: 12, step: 1 },
      ]}
      levels={[
        { id: 'half', start: { turn: 30, times: 1 }, uses: ['turn'] },
        { id: 'twice', start: { turn: 90, times: 1 }, uses: ['times'] },
        { id: 'quarter', start: { turn: 90, times: 1 } },
        { id: 'small', start: { turn: 90, times: 1 } },
      ]}
      judge={judge}
      Picture={Ball}
    />
  );
}

/** Where the first `share` of a hundred coins lie, spread out so that no pattern shows. */
const order = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);

function Ball({ settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const turn = Number(settings['turn']);
  const times = Number(settings['times']);
  const chance = chanceOf(turn, times);
  const tip = (angle: number) => `${(Math.sin(angle * (Math.PI / 180)) * 150).toFixed(1)} ${(-Math.cos(angle * (Math.PI / 180)) * 150).toFixed(1)}`;
  const tails = Math.round(chance * 100);
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <g transform="translate(215 250)">
        <circle r="168" fill="var(--sand)" fillOpacity="0.1" stroke="var(--sand)" strokeOpacity="0.6" strokeWidth="3" />
        <ellipse rx="168" ry="44" fill="none" stroke="var(--sand)" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 8" />
        <text y="-186" textAnchor="middle" fontSize="26" style={{ fill: '#e9d8a6' }}>{t('heads')}</text>
        <text y="212" textAnchor="middle" fontSize="26" style={{ fill: '#94d2bd' }}>{t('tails')}</text>
        {/* Every single turn leaves its mark. */}
        {Array.from({ length: times }, (_, i) => <path key={i} d={`M0 0 ${tip(turn * (i + 1))}`} stroke="var(--copper)" strokeWidth="4" strokeLinecap="round" opacity={0.12 + (0.25 * (i + 1)) / times} />)}
        <g className="coin-arrow" style={{ transform: `rotate(${turn * times}deg)` }}>
          <path d="M0 0V-140" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
          <path d="M-17-128 0-164 17-128Z" fill="#fff" />
        </g>
        <circle r="11" fill="#fff" />
      </g>
      {/* A hundred looks. Which one gives what, nobody knows before. */}
      <g transform="translate(452 62)">
        {order.map((place, i) => {
          const blue = verdict !== null && place < tails;
          return (
            <circle key={i} cx={(i % 10) * 32} cy={Math.floor(i / 10) * 32} r="12" fill={verdict === null ? 'none' : blue ? '#0a9396' : '#e9d8a6'} stroke={verdict === null ? '#1d4a55' : 'none'} strokeWidth="3" />
          );
        })}
        <text x="144" y="362" textAnchor="middle" fontSize="30" style={{ fill: 'var(--mint)' }}>{verdict === null ? '?' : t('chance', { n: chance })}</text>
      </g>
    </svg>
  );
}
