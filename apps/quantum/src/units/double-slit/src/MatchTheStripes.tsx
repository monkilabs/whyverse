'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge, WANTED, widthOf } from './stripes';

export function MatchTheStripes(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="double-slit"
      controls={[
        { id: 'gap', kind: 'dial', min: 1, max: 12, step: 1 },
        { id: 'wave', kind: 'dial', min: 1, max: 10, step: 1 },
      ]}
      levels={[
        { id: 'gap', start: { gap: 9, wave: 6 }, uses: ['gap'] },
        { id: 'wave', start: { gap: 6, wave: 8 }, uses: ['wave'] },
        { id: 'both', start: { gap: 2, wave: 8 } },
        { id: 'heavy', start: { gap: 6, wave: 4 } },
      ]}
      judge={judge}
      Picture={Screen}
    />
  );
}

/** One wide stripe of light and dark, in pixels, for a width of 1. */
const PIXELS = 150;

function Stripes({ width, colour, y }: { width: number; colour: string; y: number }) {
  const id = useId();
  const step = width * PIXELS;
  return (
    <>
      <defs>
        {/* cos² of the place, as a gradient that repeats. */}
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={400 - step / 2} x2={400 + step / 2} spreadMethod="repeat">
          {[0, 0.25, 0.5, 0.75, 1].map((at) => <stop key={at} offset={at} stopColor={colour} stopOpacity={Math.sin(at * Math.PI) ** 2} />)}
        </linearGradient>
      </defs>
      <rect x="0" y={y} width="800" height="120" fill="#001219" />
      <rect x="0" y={y} width="800" height="120" fill={`url(#${id})`} />
    </>
  );
}

function Screen({ level, settings }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const fade = useId();
  const gap = Number(settings['gap']);
  const wave = Number(settings['wave']);
  const apart = 5 + gap * 5;
  const ring = 6 + wave * 4;
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <defs>
        <radialGradient id={fade}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id={`${fade}m`}><rect y="280" width="800" height="230" fill="#000" /><ellipse cx="400" cy="500" rx="420" ry="215" fill={`url(#${fade})`} /></mask>
        <clipPath id={`${fade}c`}><rect y="292" width="800" height="176" /></clipPath>
      </defs>
      <Stripes width={WANTED[level] ?? 1} colour="var(--sand)" y={0} />
      <Stripes width={widthOf(gap, wave)} colour="var(--mint)" y={134} />
      <text x="16" y="34" fontSize="22" className="lab-label">{t('wanted')}</text>
      <text x="16" y="168" fontSize="22" className="lab-label">{t('mine')}</text>
      {/* The wall seen from above, with the waves that leave both openings. */}
      <g clipPath={`url(#${fade}c)`} mask={`url(#${fade}m)`} fill="none" stroke="var(--mint)" strokeWidth="3">
        {[-1, 1].map((side) => Array.from({ length: Math.ceil(420 / ring) }, (_, i) => <circle key={`${side}${i}`} cx={400 + side * apart} cy="470" r={(i + 1) * ring} opacity="0.75" />))}
      </g>
      <path d={`M0 474H${400 - apart - 7}M${400 - apart + 7} 474H${400 + apart - 7}M${400 + apart + 7} 474H800`} stroke="#0a9396" strokeWidth="12" />
    </svg>
  );
}
