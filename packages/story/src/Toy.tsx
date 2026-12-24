'use client';

import { useTranslations } from 'next-intl';
import type { Stop } from './types';

interface ToyProps {
  stop: Stop;
  pokes: number;
  onPoke(): void;
  dial: number;
  onDial(value: number): void;
}

/** What the visitor can do with the picture. The same press also works on the picture itself. */
export function Toy({ stop: { id, toy }, pokes, onPoke, dial, onDial }: ToyProps) {
  const t = useTranslations('story.stops');
  if (!toy) return null;
  if (toy.kind === 'press') {
    return (
      <div className="toy">
        <p className="toy-says" role="status">{pokes > 0 && <span key={pokes}>{t(`${id}.toy.done`)}</span>}</p>
        <button type="button" className="button toy-press" onClick={onPoke}>
          {t(`${id}.toy.label`)}
        </button>
      </div>
    );
  }
  return (
    <div className="toy toy-dial">
      <label>
        <span className="toy-label">{t(`${id}.toy.label`)}</span>
        <input type="range" min={0} max={1} step={0.01} value={dial} onChange={(event) => onDial(Number(event.target.value))}
          aria-valuetext={t(`${id}.toy.${dial < 0.34 ? 'low' : dial > 0.66 ? 'high' : 'middle'}`)} />
      </label>
      <p className="toy-ends" aria-hidden="true"><span>{t(`${id}.toy.low`)}</span><span>{t(`${id}.toy.high`)}</span></p>
    </div>
  );
}
