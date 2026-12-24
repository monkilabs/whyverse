'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import type { Element } from '../contract';
import { judge, LEVELS, LINES } from './spectrum';

export function ReadTheSpectrum(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="how-we-know"
      controls={[
        { id: 'element', kind: 'choice', options: ['hydrogen', 'helium', 'sodium', 'calcium'] },
        { id: 'stretch', kind: 'dial', min: 0, max: 0.2, step: 0.01 },
      ]}
      levels={[
        { id: 'common', start: { element: 'sodium', stretch: 0 }, uses: ['element'] },
        { id: 'sun', start: { element: 'calcium', stretch: 0 }, uses: ['element'] },
        { id: 'galaxy', start: { element: 'hydrogen', stretch: 0 }, uses: ['stretch'] },
        { id: 'both', start: { element: 'helium', stretch: 0 } },
      ]}
      judge={judge}
      Picture={Rainbows}
    />
  );
}

const [FROM, TO] = [380, 760];
const COLOURS = [[380, '#3a0a78'], [420, '#5a1ee0'], [460, '#1f5cff'], [490, '#12c4d8'], [520, '#22d04a'], [565, '#c8e02a'], [585, '#ffdf2a'], [620, '#ff8a1f'], [660, '#f0301c'], [760, '#6a0606']] as const;
const x = (nm: number) => ((nm - FROM) / (TO - FROM)) * 800;

function Rainbows({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const star = LEVELS[level] ?? LEVELS['common']!;
  const mine = LINES[settings['element'] as Element] ?? LINES.hydrogen;
  const stretch = Number(settings['stretch']);
  const lines = (nms: readonly number[], by: number, y: number, height: number) =>
    nms.map((nm) => <rect key={nm} x={x(nm * (1 + by)) - 2.5} y={y} width="5" height={height} fill="#001219" style={{ transition: 'x 0.25s' }} />);
  return (
    <svg viewBox="0 0 800 440" role="img" aria-label={t('label')}>
      <defs>
        <linearGradient id="rainbow">{COLOURS.map(([nm, colour]) => <stop key={nm} offset={(nm - FROM) / (TO - FROM)} stopColor={colour} />)}</linearGradient>
      </defs>
      <text x="16" y="36" fontSize="24">{t('star')}</text>
      <rect y="50" width="800" height="140" fill="url(#rainbow)" />
      {lines(LINES[star.element], star.stretch, 50, 140)}
      {/* Fine guides from the star's lines down to the sample. */}
      {LINES[star.element].map((nm) => <line key={nm} x1={x(nm * (1 + star.stretch))} x2={x(nm * (1 + star.stretch))} y1="190" y2="252" stroke={verdict === 'won' ? '#94d2bd' : '#a5bdb8'} strokeWidth="2" strokeDasharray="4 6" />)}
      <rect y="252" width="800" height="140" fill="url(#rainbow)" />
      {lines(mine, stretch, 252, 140)}
      <text x="16" y="424" fontSize="24">{t('sample')}</text>
    </svg>
  );
}
