'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { MinigameFrame, type LevelResult, type MinigameLevel, type Stars } from '@learning';
import { Button } from '@ui';
import type { LabControl, LabGameProps, LabLevel, Settings, Verdict } from './contract';

/** Three stars for the first or second try, two up to the fourth, then one. */
export const starsFor = (tries: number): Stars => (tries <= 2 ? 3 : tries <= 4 ? 2 : 1);

/**
 * A minigame about finding the right settings: turn the dials, watch the picture, and check.
 * A miss gives a hint, and the visitor goes on from there.
 */
export function LabGame({ chapter, controls, levels, judge, Picture, progress, moving }: LabGameProps) {
  const t = useTranslations('story.game');
  const common = useTranslations('game');
  const text = ({ id }: LabLevel): MinigameLevel => ({
    id,
    title: t(`levels.${id}.title`),
    goal: t(`levels.${id}.goal`),
    takeaway: t(`levels.${id}.takeaway`),
  });
  const [first, ...rest] = levels;
  return (
    <MinigameFrame
      chapter={chapter}
      levels={[text(first), ...rest.map(text)]}
      progress={progress}
      labels={{
        start: common('start'),
        levels: common('levels'),
        next: common('next'),
        retry: common('retry'),
        again: common('again'),
        won: common('won'),
        missed: common('missed'),
        finished: common('finished'),
        stars: (stars) => common('stars', { stars }),
      }}
    >
      {({ level: { id }, report }) => {
        const level = levels.find((candidate) => candidate.id === id) ?? first;
        const used = level.uses ? controls.filter((control) => level.uses?.includes(control.id)) : controls;
        return <Bench level={level} controls={used} judge={judge} Picture={Picture} moving={moving} report={report} />;
      }}
    </MinigameFrame>
  );
}

interface BenchProps extends Pick<LabGameProps, 'judge' | 'Picture' | 'moving'> {
  level: LabLevel;
  controls: readonly LabControl[];
  report(result: LevelResult): void;
}

function Bench({ level, controls, judge, Picture, moving, report }: BenchProps) {
  const t = useTranslations('story.game');
  const common = useTranslations('game');
  const [settings, setSettings] = useState<Settings>(level.start);
  const [tries, setTries] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  const set = (id: string, value: number | string) => {
    setSettings((all) => ({ ...all, [id]: value }));
    setVerdict(null);
  };
  const check = () => {
    const now = judge(level.id, settings);
    setTries(tries + 1);
    setVerdict(now);
    if (now === 'won') report({ outcome: 'won', stars: starsFor(tries + 1) });
  };

  return (
    <div className="lab">
      <div className="lab-picture">
        <Picture level={level.id} settings={settings} moving={moving} tries={tries} verdict={verdict} onSet={set} />
      </div>
      <div className="lab-controls">
        {controls.map((control) => (
          <Control key={control.id} control={control} value={settings[control.id]} onSet={(value) => set(control.id, value)} />
        ))}
        <Button onClick={check}>{t.has('check') ? t('check') : common('check')}</Button>
        <p role="status" className="lab-hint">
          {verdict && verdict !== 'won' && <span key={tries}>{t(`hints.${verdict}`)}</span>}
        </p>
      </div>
    </div>
  );
}

function Control({ control, value, onSet }: { control: LabControl; value: number | string | undefined; onSet(value: number | string): void }) {
  const t = useTranslations('story.game');
  const common = useTranslations('game');
  const name = useId();
  const label = t(`controls.${control.id}`);
  if (control.kind === 'choice') {
    return (
      <fieldset className="lab-choice">
        <legend>{label}</legend>
        {control.options.map((option) => (
          <label key={option}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onSet(option)} />
            <span>{t(`options.${option}`)}</span>
          </label>
        ))}
      </fieldset>
    );
  }
  const clicks = control.kind === 'clicks' ? control.of : null;
  const { min, max, step } = control.kind === 'clicks' ? { min: 0, max: control.of.length - 1, step: 1 } : control;
  const n = Number(value ?? (clicks ? clicks[0] : min));
  const at = clicks ? Math.max(0, clicks.indexOf(n)) : n;
  const move = (to: number) => {
    // Steps such as 0.1 add up to 0.30000000000000004.
    const place = Number(Math.min(max, Math.max(min, to)).toFixed(4));
    onSet(clicks ? (clicks[place] ?? n) : place);
  };
  const said = t.has(`values.${control.id}`) ? t(`values.${control.id}`, { n }) : String(n);
  return (
    <div className="lab-dial">
      <label htmlFor={name}>{label}</label>
      <output htmlFor={name}>{said}</output>
      <div className="lab-slider">
        <button type="button" aria-label={common('less', { control: label })} onClick={() => move(at - step)}>−</button>
        <input id={name} type="range" min={min} max={max} step={step} value={at} aria-valuetext={said} onChange={(event) => move(Number(event.target.value))} />
        <button type="button" aria-label={common('more', { control: label })} onClick={() => move(at + step)}>+</button>
      </div>
    </div>
  );
}
