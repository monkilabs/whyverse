'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@ui';
import { LabGame, type GameProps, type PictureProps } from '@story';
import type { Pair } from '../contract';
import { chirp, heard, judge, LEVELS, phaseOf } from './chirp';

export function MatchTheChirp(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="gravitational-waves"
      controls={[
        { id: 'mass', kind: 'dial', min: 10, max: 100, step: 1 },
        { id: 'near', kind: 'dial', min: 1, max: 10, step: 1 },
      ]}
      levels={[
        { id: 'first', start: { mass: 25, near: 7 }, uses: ['mass'] },
        { id: 'light', start: { mass: 60, near: 7 }, uses: ['mass'] },
        { id: 'quiet', start: { mass: 80, near: 9 } },
        { id: 'noise', start: { mass: 70, near: 9 } },
      ]}
      judge={judge}
      Picture={Detector}
    />
  );
}

const POINTS = 1100;
const lineOf = (wave: (moment: number) => number) =>
  Array.from({ length: POINTS + 1 }, (_, i) => `${((i / POINTS) * 800).toFixed(1)},${(220 - wave(i / POINTS) * 150).toFixed(1)}`).join(' ');

/** Plays a wave slower and higher than it was, so that small speakers can do it too. */
function sing(audio: AudioContext, { mass, near }: Pair, start: number) {
  const seconds = 1.1;
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const left = 1 - i / samples.length;
    // Softly in, and out before it can click.
    const swell = Math.min(1, (1 - left) * 12) * Math.min(1, left * 60);
    samples[i] = Math.sin(phaseOf(mass, left * 0.2) * 30) * swell * (0.25 + 0.75 * (1 - left) ** 2) * (near / 10) * 0.5;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start(audio.currentTime + start);
}

function Detector({ level, settings, verdict }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const mine: Pair = { mass: Number(settings['mass']), near: Number(settings['near']) };
  const theirs = useMemo(() => lineOf((moment) => heard(level, moment)), [level]);
  const audio = useRef<AudioContext>(null);
  useEffect(() => () => void audio.current?.close(), []);
  const listen = () => {
    if (typeof AudioContext === 'undefined') return;
    audio.current ??= new AudioContext();
    void audio.current.resume();
    sing(audio.current, LEVELS[level] ?? mine, 0.05);
    sing(audio.current, mine, 1.45);
  };
  return (
    <div className="detector">
      <svg viewBox="0 0 800 440" role="img" aria-label={t('label')}>
        <line x1="0" x2="800" y1="220" y2="220" stroke="#1d4a55" strokeWidth="2" />
        <polyline points={theirs} fill="none" stroke="#a5bdb8" strokeWidth="7" strokeLinejoin="round" opacity="0.75" />
        <polyline points={lineOf((moment) => chirp(mine, moment))} fill="none" stroke={verdict === 'won' ? '#94d2bd' : 'var(--mint)'} strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <Button variant="secondary" onClick={listen}>{t('listen')}</Button>
    </div>
  );
}
