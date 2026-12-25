'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { CASES, judge, lampOn, RULES } from './circuit';

export function MakeItDecide(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="switch"
      controls={[
        { id: 'wiring', kind: 'choice', options: ['row', 'side'] },
        { id: 'a', kind: 'choice', options: ['closes-a', 'opens-a'] },
        { id: 'b', kind: 'choice', options: ['closes-b', 'opens-b'] },
      ]}
      levels={[
        { id: 'both', start: { wiring: 'side', a: 'closes-a', b: 'closes-b' } },
        { id: 'either', start: { wiring: 'row', a: 'closes-a', b: 'closes-b' } },
        { id: 'neither', start: { wiring: 'side', a: 'opens-a', b: 'closes-b' } },
        { id: 'only', start: { wiring: 'side', a: 'opens-a', b: 'opens-b' } },
      ]}
      judge={judge}
      Picture={Circuit}
    />
  );
}

const WIRE = { fill: 'none', stroke: '#a5bdb8', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** A switch as it stands while nobody presses its button. */
function Contact({ x, y, name, closed }: { x: number; y: number; name: string; closed: boolean }) {
  return (
    <g>
      <line x1={x - 46} y1={y} x2={x + 42} y2={closed ? y : y - 40} stroke="var(--sand)" strokeWidth="8" strokeLinecap="round" style={{ transition: 'all 0.25s' }} />
      <circle cx={x - 48} cy={y} r="8" fill="var(--sand)" />
      <circle cx={x + 48} cy={y} r="8" fill="var(--sand)" />
      <text x={x} y={y + 44} textAnchor="middle" fontSize="28" fontWeight="700">{name}</text>
    </g>
  );
}

function Circuit({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const row = settings['wiring'] === 'row';
  const [a, b] = [settings['a'] === 'opens-a', settings['b'] === 'opens-b'];
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <g transform="translate(0 34)">
        <path d="M90 200V60H190M610 60H710V130M710 210V290H90V250" {...WIRE} />
        {row ? <path d="M190 60H192M288 60H432M528 60H610" {...WIRE} /> : <path d="M190 60H250V20H352M448 20H550V60M250 60V130H352M448 130H550V60H610" {...WIRE} />}
        {/* The battery and the lamp. */}
        <path d="M56 206H124M72 228H108M90 228V250" stroke="var(--sand)" strokeWidth="8" strokeLinecap="round" />
        <circle cx="710" cy="170" r="40" fill="#04222b" stroke="#a5bdb8" strokeWidth="5" />
        <path d="M682 142 738 198M738 142 682 198" stroke="#a5bdb8" strokeWidth="4" />
        <Contact {...(row ? { x: 240, y: 60 } : { x: 400, y: 20 })} name="A" closed={a} />
        <Contact {...(row ? { x: 480, y: 60 } : { x: 400, y: 130 })} name="B" closed={b} />
      </g>
      {verdict !== null && (
        <g>
          <text x="40" y="366" fontSize="28">{t('pressed')}</text>
          {CASES.map((each, i) => {
            const on = lampOn(settings, each.a, each.b);
            const right = on === RULES[level]!(each.a, each.b);
            return (
              <g key={each.id} transform={`translate(${130 + i * 180} 420)`}>
                {on && <circle r="46" fill="var(--sand)" opacity="0.25" />}
                <circle r="30" fill={on ? 'var(--sand)' : '#04222b'} stroke={right ? 'var(--mint)' : '#e05a3c'} strokeWidth="6" strokeDasharray={right ? undefined : '9 7'} />
                <text y="70" textAnchor="middle" fontSize="28">{t(each.id)}</text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
