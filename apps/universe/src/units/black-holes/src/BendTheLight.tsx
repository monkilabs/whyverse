'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps, useClock } from '@story';
import { judge, TARGETS, traceRay } from './ray';

export function BendTheLight(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="black-holes"
      controls={[{ id: 'aim', kind: 'dial', min: 2.4, max: 8, step: 0.01 }]}
      levels={[
        { id: 'nudge', start: { aim: 8 } },
        { id: 'corner', start: { aim: 5 } },
        { id: 'back', start: { aim: 3.5 } },
        { id: 'edge', start: { aim: 3 } },
      ]}
      judge={judge}
      Picture={Space}
    />
  );
}

/** One radius of the horizon, in units of the picture. */
const UNIT = 30;
const at = ({ x, y }: { x: number; y: number }) => `${(400 + x * UNIT).toFixed(1)},${(250 - y * UNIT).toFixed(1)}`;

/** Where a ray that turns by this much comes out: the telescope looks along it. */
function telescopeFor(bend: number): { x: number; y: number; turn: number } {
  // Look for the aim whose ray turns that far. A larger aim always turns less.
  let [near, far] = [2.599, 9];
  for (let i = 0; i < 40; i++) {
    const middle = (near + far) / 2;
    const turned = traceRay(middle).bend;
    if (turned === null || turned > bend) near = middle;
    else far = middle;
  }
  const { path } = traceRay(far);
  // Far out on its way, but still inside the picture.
  const outward = path.findLastIndex(({ x, y }) => Math.abs(x) < 9.6 && Math.abs(y) < 6);
  const [here, before] = [path[outward] ?? { x: 9, y: 0 }, path[outward - 1] ?? { x: 0, y: 0 }];
  return { ...here, turn: (Math.atan2(-(here.y - before.y), here.x - before.x) * 180) / Math.PI };
}

function Space({ level, settings, moving, verdict, tries }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const aim = Number(settings['aim']);
  const ray = useMemo(() => traceRay(aim), [aim]);
  const telescope = useMemo(() => telescopeFor(TARGETS[level]?.bend ?? 90), [level]);
  const time = useClock(moving, 1);
  const sent = verdict !== null;
  const points = ray.path.map(at).join(' ');
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 131) % 800} cy={(i * 77 + (i % 7) * 19) % 500} r={i % 9 === 0 ? 1.8 : 1} fill="#fff" opacity="0.5" />)}
      <circle cx="400" cy="250" r={UNIT * 2.6} fill="none" stroke="#ffb057" strokeWidth="2" strokeDasharray="2 8" opacity="0.65" />
      <circle cx="400" cy="250" r={UNIT} fill="#000" stroke="#ffcf9a" strokeWidth="3" />

      <g transform={`translate(${400 + telescope.x * UNIT} ${250 - telescope.y * UNIT}) rotate(${telescope.turn})`}>
        <path d="M0 -19 44 -13V13L0 19z" fill={verdict === 'won' ? '#94d2bd' : '#dfe6ff'} />
        <path d="M0 -19V19" stroke="var(--mint)" strokeWidth="6" />
      </g>

      {/* The lamp, and where it aims. */}
      <line x1="0" x2="400" y1={250 - aim * UNIT} y2={250 - aim * UNIT} stroke="#ffe08a" strokeWidth="2" strokeDasharray="3 9" opacity="0.6" />
      <path d={`M0 ${236 - aim * UNIT}h26l14 -8v44l-14 -8H0z`} fill="#ffc83f" />
      {sent && (
        <polyline key={tries} points={points} fill="none" stroke="#fff2b0" strokeWidth="4.5" strokeLinejoin="round" pathLength={1} className={moving ? 'ray' : undefined} />
      )}
      {!sent && moving && <circle cx={40 + ((time * 180) % 200)} cy={250 - aim * UNIT} r="4" fill="#fff2b0" opacity={1 - ((time * 180) % 200) / 200} />}
    </svg>
  );
}
