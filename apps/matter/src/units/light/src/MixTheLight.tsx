'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import type { Mix } from '../contract';
import { judge, WANTED } from './mix';

const lamp = (id: string) => ({ id, kind: 'dial', min: 0, max: 10, step: 1 }) as const;

export function MixTheLight(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="light"
      controls={[lamp('red'), lamp('green'), lamp('blue')]}
      levels={[
        { id: 'white', start: { red: 10, green: 10, blue: 1 }, uses: ['blue'] },
        { id: 'yellow', start: { red: 3, green: 3, blue: 6 } },
        { id: 'violet', start: { red: 2, green: 5, blue: 5 } },
        { id: 'candle', start: { red: 4, green: 4, blue: 8 } },
      ]}
      judge={judge}
      Picture={Lamps}
    />
  );
}

/** Light adds up evenly, but a screen's numbers don't: this turns the one into the other. */
const colourOf = ({ red, green, blue }: Mix) => `rgb(${[red, green, blue].map((part) => Math.round(255 * (part / 10) ** (1 / 1.8))).join(' ')})`;

function Lamps({ level, settings }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const glow = useId();
  const wanted = WANTED[level]!;
  const mine: Mix = { red: Number(settings['red']), green: Number(settings['green']), blue: Number(settings['blue']) };
  const only = (part: keyof Mix): Mix => ({ red: 0, green: 0, blue: 0, [part]: mine[part] });
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <defs><radialGradient id={glow}><stop offset="0.55" stopColor="#fff" stopOpacity="0.28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
      <circle cx="330" cy="235" r="235" fill={`url(#${glow})`} />
      <path d="M330 75A160 160 0 0 0 330 395Z" fill={colourOf(wanted)} />
      <path d="M330 75A160 160 0 0 1 330 395Z" fill={colourOf(mine)} style={{ transition: 'fill 0.2s' }} />
      <text x="250" y="450" textAnchor="middle" fontSize="30">{t('wanted')}</text>
      <text x="412" y="450" textAnchor="middle" fontSize="30">{t('yours')}</text>
      {/* The three lamps on their own. */}
      {(['red', 'green', 'blue'] as const).map((part, i) => <circle key={part} cx="690" cy={105 + i * 130} r="48" fill={colourOf(only(part))} stroke="#3c7680" strokeWidth="4" />)}
    </svg>
  );
}
