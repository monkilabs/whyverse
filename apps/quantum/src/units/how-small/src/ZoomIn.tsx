'use client';

import { useId, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import type { ThingId } from '../contract';
import { judge, POWERS, THINGS } from './zoom';

export function ZoomIn(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="how-small"
      controls={[{ id: 'power', kind: 'clicks', of: POWERS }]}
      levels={[
        { id: 'cell', start: { power: 0 } },
        { id: 'virus', start: { power: 5 } },
        { id: 'atom', start: { power: 7 } },
        { id: 'core', start: { power: 10 } },
      ]}
      judge={judge}
      Picture={Glass}
    />
  );
}

const spots = (count: number, out: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const angle = i * 2.39996 + turn;
    const far = out * Math.sqrt((i + 0.5) / count);
    return { x: Math.round(Math.cos(angle) * far), y: Math.round(Math.sin(angle) * far), i };
  });
const around = (count: number, out: number) => Array.from({ length: count }, (_, i) => ({ x: Math.round(Math.cos((i / count) * Math.PI * 2) * out), y: Math.round(Math.sin((i / count) * Math.PI * 2) * out), i }));

/** Each drawn in a circle with a radius of 100. */
const DRAWN: Record<ThingId, ReactNode> = {
  child: (
    <g strokeLinecap="round" strokeWidth="19" fill="none">
      <path d="M-12 42V92M12 42V92" stroke="#0a9396" />
      <path d="M-22-18-48 20M22-18 50-46" stroke="#e9d8a6" strokeWidth="13" />
      <path d="M0-18V34" stroke="#ca6702" strokeWidth="46" />
      <circle cy="-64" r="28" fill="#e9d8a6" />
      <path d="M-26-70q26-34 52 0" stroke="#7a3a06" strokeWidth="13" />
      <path d="M-9-62h.1M9-62h.1" stroke="#05222b" strokeWidth="6" />
      <path d="M-8-50q8 7 16 0" stroke="#05222b" strokeWidth="3.5" />
    </g>
  ),
  ant: (
    <g fill="#ca6702" stroke="#ca6702" strokeLinecap="round">
      <path d="M-20 0-46 44M-6 0-8 50M8 0 34 46M-20 0-46-44M-6 0-8-50M8 0 34-46M62-10 88-34M62 10 88 34" fill="none" strokeWidth="6" />
      <ellipse cx="-56" rx="38" ry="25" stroke="none" />
      <ellipse rx="26" ry="15" stroke="none" />
      <circle cx="48" r="21" stroke="none" />
      <circle cx="56" cy="-9" r="4" fill="#fff" stroke="none" />
      <circle cx="56" cy="9" r="4" fill="#fff" stroke="none" />
    </g>
  ),
  cell: (
    <g>
      <path d="M0-98C58-104 104-52 96 6 92 66 48 100-6 96-66 96-102 54-96-4-94-60-56-92 0-98Z" fill="#ca6702" fillOpacity="0.32" stroke="#ca6702" strokeWidth="6" />
      {spots(26, 82, 1).map(({ x, y, i }) => <ellipse key={i} cx={x} cy={y} rx={i % 3 ? 4 : 11} ry={i % 3 ? 4 : 5} transform={`rotate(${i * 50} ${x} ${y})`} fill={i % 3 ? '#e9d8a6' : '#94d2bd'} fillOpacity="0.75" />)}
      <circle cx="12" cy="-6" r="34" fill="#0a9396" stroke="#94d2bd" strokeWidth="4" />
      <circle cx="20" cy="-12" r="11" fill="#005f73" />
    </g>
  ),
  virus: (
    <g>
      {around(16, 84).map(({ x, y, i }) => (
        <g key={i} stroke="#94d2bd" strokeWidth="6" strokeLinecap="round">
          <path d={`M${x * 0.7} ${y * 0.7} ${x} ${y}`} />
          <circle cx={x} cy={y} r="8" fill="#e9d8a6" stroke="none" />
        </g>
      ))}
      <circle r="60" fill="#0a9396" stroke="#94d2bd" strokeWidth="5" />
      {spots(10, 46).map(({ x, y, i }) => <circle key={i} cx={x} cy={y} r="6" fill="#94d2bd" fillOpacity="0.6" />)}
    </g>
  ),
  atom: (
    <g>
      {spots(260, 98).map(({ x, y, i }) => <circle key={i} cx={x} cy={y} r="2.6" fill="#94d2bd" fillOpacity={1 - i / 300} />)}
      <circle r="1.4" fill="#ca6702" />
    </g>
  ),
  core: <g>{spots(24, 78).map(({ x, y, i }) => <circle key={i} cx={x} cy={y} r="22" fill={i % 2 ? '#ca6702' : '#0a9396'} stroke="#001219" strokeWidth="2.5" />)}</g>,
};

/** What is around the thing, seen at this power: skin, then cells, then molecules, then nothing. */
function Around({ power }: { power: number }) {
  if (power >= 11) return power < 14 ? <>{spots(46, 230, power).map(({ x, y, i }) => <circle key={i} cx={x} cy={y} r="2" fill="#94d2bd" fillOpacity={(0.5 * (14 - power)) / 3} />)}</> : null;
  const kinds = [[7, '#05222b', 70], [16, '#4a1a08', 44], [60, '#bb3e03', 22], [30, '#bb3e03', 34], [14, '#bb3e03', 54], [22, '#05222b', 30], [40, '#1d4a55', 20], [60, '#005f73', 14], [90, '#005f73', 17], [30, '#005f73', 30], [12, '#005f73', 46]] as const;
  const [count, colour, r] = kinds[power] ?? kinds[0];
  return <>{spots(count, 250, power).map(({ x, y, i }) => <circle key={i} cx={x} cy={y} r={r * (0.8 + ((i * 7) % 5) / 10)} fill={colour} fillOpacity="0.55" />)}</>;
}

function Glass({ settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const lens = useId();
  const power = Number(settings['power']);
  // A thing fills the picture at its own power. One step further out it is ten times smaller.
  const shown = THINGS.filter((thing) => Math.abs(thing.power - power) <= 1);
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <defs><clipPath id={lens}><circle r="215" /></clipPath></defs>
      <g transform="translate(330 250)">
        <path d="M160 160 262 236" stroke="#0a9396" strokeWidth="34" strokeLinecap="round" />
        <circle r="215" fill="#001219" />
        <g clipPath={`url(#${lens})`}>
          <Around power={power} />
          {shown.map(({ id, power: own }) => (
            <g key={id} className="zoomed" style={{ transform: `scale(${2 * 10 ** (power - own)})` }} opacity={own < power ? 0.25 : 1}>{DRAWN[id]}</g>
          ))}
        </g>
        <circle r="215" fill="none" stroke="var(--sand)" strokeWidth="12" />
        <path d="M-150-110A186 186 0 0 1-70-172" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.4" />
      </g>
      {/* What it is, the visitor has to see. The name comes after the check. */}
      {verdict !== null && shown.filter((thing) => thing.power === power).map(({ id }) => <text key={id} x="590" y="110" fontSize="40" style={{ fill: 'var(--mint)' }}>{t(id)}</text>)}
      {/* Where we are, from a metre down to a millionth of a nanometre. Every step looks the same, or the scale would tell where the things are. */}
      <g transform="translate(770 40)">
        <path d="M0 0V420" stroke="#1d4a55" strokeWidth="4" strokeLinecap="round" />
        {POWERS.map((step) => <circle key={step} cy={step * 28} r="4.5" fill="#1d4a55" />)}
        <circle cy={power * 28} r="12" fill="var(--copper)" />
      </g>
    </svg>
  );
}
