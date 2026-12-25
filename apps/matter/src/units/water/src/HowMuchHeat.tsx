'use client';

import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge, stateOf } from './heat';

export function HowMuchHeat(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="water"
      controls={[{ id: 'energy', kind: 'dial', min: 0, max: 3200, step: 10 }]}
      levels={[
        { id: 'melt', start: { energy: 1000 } },
        { id: 'half', start: { energy: 600 } },
        { id: 'boil', start: { energy: 400 } },
        { id: 'gone', start: { energy: 1500 } },
      ]}
      judge={judge}
      Picture={Glass}
    />
  );
}

/** Eight blocks of ice, from the top of the pile down. */
const BLOCKS = [[330, 150, 8], [410, 138, -12], [470, 176, 16], [300, 214, -6], [380, 222, 10], [452, 246, -14], [330, 290, 12], [414, 306, -4]] as const;

function Glass({ settings, tries, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const energy = Number(settings['energy']);
  const { ice, steam, celsius } = verdict === null ? stateOf(0) : stateOf(energy);
  const water = 1 - ice - steam;
  const flame = 0.35 + energy / 2400;
  // Ice swims, so the water stands as high as all of it would when melted.
  const level = 370 - 190 * (1 - steam) * Math.min(1, water + ice * 0.5);
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={t('label')}>
      <g key={tries}>
        {water > 0 && <rect x="262" y={level} width="276" height={372 - level} fill="#1f7f94" opacity="0.75" />}
        {BLOCKS.slice(Math.round((1 - ice) * BLOCKS.length)).map(([x, y, turn], i) => <rect key={i} x={x - 34} y={y - 34 + (1 - ice) * 40} width="68" height="68" rx="9" fill="#dff3f5" opacity="0.88" transform={`rotate(${turn} ${x} ${y})`} />)}
        {celsius >= 99.9 && Array.from({ length: 16 }, (_, i) => <circle key={i} cx={282 + ((i * 97) % 240)} cy={372 - ((i * 53) % Math.max(20, 360 - level))} r={4 + (i % 4) * 2} fill="none" stroke="#dff3f5" strokeWidth="2" />)}
        {steam > 0 && Array.from({ length: Math.ceil(steam * 14) }, (_, i) => <circle key={i} cx={280 + ((i * 83) % 250)} cy={92 - ((i * 31) % 80)} r={16 + (i % 3) * 7} fill="#dff3f5" opacity="0.17" />)}
      </g>
      <path d="M254 90V360q0 20 20 20H526q20 0 20-20V90" fill="none" stroke="#a5bdb8" strokeWidth="6" strokeLinecap="round" />
      <path d={`M400 ${476 - 70 * flame}q${34 * flame} ${34 * flame} 0 ${70 * flame}q${-34 * flame} ${-36 * flame} 0 ${-70 * flame}`} fill="var(--copper)" transform="translate(0 6)" />
      <text x="784" y="44" textAnchor="end" fontSize="30">{verdict === null ? t('before') : t('result', { ice, steam, celsius: Math.round(celsius) })}</text>
    </svg>
  );
}
