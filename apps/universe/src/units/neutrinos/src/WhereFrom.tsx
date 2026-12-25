'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { flashesOf, judge, sideOf } from './trail';

export function WhereFrom(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="neutrinos"
      controls={[{ id: 'from', kind: 'dial', min: 0, max: 355, step: 5 }]}
      levels={[
        { id: 'clear', start: { from: 330 } },
        { id: 'below', start: { from: 90 } },
        { id: 'noise', start: { from: 180 } },
        { id: 'faint', start: { from: 0 } },
      ]}
      judge={judge}
      Picture={Ice}
    />
  );
}

/** From the grid of the ice to the picture. */
const STEP = 50;
const X = (x: number) => 400 + x * STEP;
const Y = (y: number) => 250 - y * STEP;
const COLUMNS = Array.from({ length: 15 }, (_, i) => i - 7);
const ROWS = Array.from({ length: 9 }, (_, i) => i - 4);

/** From white over mint to deep teal: what was seen first is large and bright. */
const tone = (at: number) => `color-mix(in oklab, ${at < 0.5 ? '#ffffff' : '#0b7c86'} ${Math.round(Math.abs(at - 0.5) * 200)}%, #7fd6c8)`;

function Ice({ level, settings, moving, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const head = useId();
  const flashes = flashesOf(level);
  const inOrder = [...flashes].sort((a, b) => a.at - b.at);
  const [first, last] = [inOrder[0]!, inOrder.at(-1)!];
  const from = (Number(settings['from']) * Math.PI) / 180;
  const [dx, dy] = [Math.sin(from), -Math.cos(from)];
  const reach = Math.min(385 / Math.max(Math.abs(dx), 0.01), 235 / Math.max(Math.abs(dy), 0.01));
  const won = verdict === 'won';
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label', { first: t(`sides.${sideOf(first.x, first.y)}`), last: t(`sides.${sideOf(last.x, last.y)}`) })}>
      <defs>
        <marker id={head} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill={won ? 'var(--mint)' : 'var(--sand)'} /></marker>
      </defs>
      {COLUMNS.map((x) => <line key={x} x1={X(x)} x2={X(x)} y1="0" y2="462" stroke="#17434d" strokeWidth="2" />)}
      {COLUMNS.flatMap((x) => ROWS.map((y) => <circle key={`${x},${y}`} cx={X(x)} cy={Y(y)} r="4" fill="#2b616b" />))}
      <line x1={400 + dx * reach} y1={250 + dy * reach} x2={400 - dx * reach * 0.93} y2={250 - dy * reach * 0.93} stroke={won ? 'var(--mint)' : 'var(--sand)'} strokeWidth={won ? 5 : 3} strokeDasharray={won ? undefined : '10 9'} markerEnd={`url(#${head})`} />
      {flashes.map(({ x, y, at, false: chance }) => (
        <circle key={`${x},${y}`} className={moving ? 'flash' : undefined} style={{ animationDelay: `${(at * 1.8).toFixed(2)}s` }} cx={X(x)} cy={Y(y)} r={19 - at * 11} fill={tone(at)} opacity={won && chance ? 0.25 : 1} />
      ))}
    </svg>
  );
}
