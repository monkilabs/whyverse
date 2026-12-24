'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge, MASSES, starOf } from './maker';

export function StarMaker(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="stars"
      controls={[{ id: 'mass', kind: 'clicks', of: MASSES }]}
      levels={[
        { id: 'old', start: { mass: 1 } },
        { id: 'blue', start: { mass: 1 } },
        { id: 'pulsar', start: { mass: 3 } },
        { id: 'hole', start: { mass: 5 } },
      ]}
      judge={judge}
      Picture={Workshop}
    />
  );
}

/** A life of 4 million to 5 trillion years, on a candle that each step to the right makes ten times as long. */
const candle = (life: number) => 40 + ((Math.log10(life) - 0.5) / 6.3) * 460;

function Workshop({ settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const shine = useId();
  const mass = Number(settings['mass']);
  const { heat, life, end, colour, size } = starOf(mass);
  const radius = 26 + Math.sqrt(size) * 34;
  const long = life >= 1_000_000 ? t('trillion') : life >= 1000 ? t('billion', { n: life / 1000 }) : t('million', { n: life });
  const known = verdict !== null;
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={known ? t('label', { n: mass, heat }) : t('unknown', { n: mass })}>
      <defs>
        <radialGradient id={shine}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.35" stopColor={colour} />
          <stop offset="0.5" stopColor={colour} stopOpacity="0.45" />
          <stop offset="1" stopColor={colour} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="250" cy="215" r={radius * 2} fill={`url(#${shine})`} className="maker-glow" />
      <circle cx="250" cy="215" r={radius} fill={colour} />
      <text x="250" y="462" textAnchor="middle" fontSize="30" style={{ fill: colour }}>{known ? t('heat', { n: heat }) : t('secret')}</text>

      <g transform="translate(470 70)">
        <text fontSize="22" style={{ fill: 'var(--muted)' }}>{t('life')}</text>
        <rect y="16" width="290" height="20" rx="10" fill="#05222b" />
        {known && <rect y="16" width={candle(life) * 0.58} height="20" rx="10" fill={colour} />}
        <text y="72" fontSize="28">{known ? long : t('secret')}</text>
      </g>
      <g transform="translate(470 230)">
        <text fontSize="22" style={{ fill: 'var(--muted)' }}>{t('end')}</text>
        <circle cx="60" cy="86" r="52" fill="#001219" stroke="#1d4a55" strokeWidth="2" />
        {!known && <text x="60" y="103" textAnchor="middle" fontSize="50" style={{ fill: 'var(--mint)' }}>{t('secret')}</text>}
        {known && end === 'white' && <circle cx="60" cy="86" r="11" fill="#fff" />}
        {known && end === 'neutron' && <path d="M60 86 34 44M60 86 86 128" stroke="#8fc2ff" strokeWidth="9" strokeLinecap="round" opacity="0.7" />}
        {known && end === 'neutron' && <circle cx="60" cy="86" r="8" fill="#e4efff" />}
        {known && end === 'hole' && <ellipse cx="60" cy="86" rx="44" ry="13" fill="none" stroke="#ffb45c" strokeWidth="7" />}
        {known && end === 'hole' && <circle cx="60" cy="84" r="17" fill="#000" stroke="#ffe2b0" strokeWidth="2.5" />}
        {known && <text x="128" y="95" fontSize="26">{t(end)}</text>}
      </g>
    </svg>
  );
}
