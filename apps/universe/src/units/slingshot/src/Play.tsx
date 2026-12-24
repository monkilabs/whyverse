'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { LevelResult } from '@learning';
import { Button } from '@ui';
import type { Aim, Flight, SlingshotLevel } from '../contract';
import { flyProbe, previewPath } from './flight';
import { FlightMap } from './FlightMap';

/** Flight seconds per real second. A long flight goes faster, so that nobody waits for more than this. */
const PACE = 2;
const LONGEST_SHOW = 8;

interface PlayProps {
  level: SlingshotLevel;
  moving: boolean;
  aim: Aim;
  onAim(aim: Aim): void;
  /** The visitor's last flight in this level. */
  before?: Flight;
  onFlight(flight: Flight): void;
  report(result: LevelResult): void;
}

export function Play({ level, moving, aim, onAim, before, onFlight, report }: PlayProps) {
  const t = useTranslations('story.slingshot');
  const bodyName = useTranslations('story.slingshot.bodies');
  const [flight, setFlight] = useState<Flight>();
  const [time, setTime] = useState(0);
  const preview = useMemo(() => previewPath(level, aim), [level, aim]);

  const finish = (flown: Flight) => {
    onFlight(flown);
    if (flown.stars > 0) return report({ outcome: 'won', stars: flown.stars as 1 | 2 | 3 });
    const reason =
      flown.end === 'crashed' && flown.hit ? t('miss.crashed', { body: bodyName(flown.hit) }) : t(flown.end === 'late' ? 'miss.late' : 'miss.lost');
    report({ outcome: 'missed', reason });
  };
  // The flight outlives many renders; it must call the newest `finish`.
  const latestFinish = useRef(finish);
  useEffect(() => {
    latestFinish.current = finish;
  });

  useEffect(() => {
    if (!flight) return;
    const duration = flight.path[flight.path.length - 1]?.time ?? 0;
    const pace = Math.max(PACE, duration / LONGEST_SHOW);
    let frame = 0;
    let start: number | undefined;
    const show = (now: number) => {
      start ??= now;
      const reached = moving ? Math.min(((now - start) / 1000) * pace, duration) : duration;
      setTime(reached);
      if (reached < duration) frame = requestAnimationFrame(show);
      else latestFinish.current(flight);
    };
    if (moving) frame = requestAnimationFrame(show);
    else show(0);
    return () => cancelAnimationFrame(frame);
    // Turning the motion off during a flight shows the rest of it at once.
  }, [flight, moving]);

  return (
    <div className="slingshot">
      <FlightMap
        level={level}
        label={t('map', { target: bodyName(level.target.body) })}
        bodyName={(id) => bodyName(id)}
        earthName={bodyName('earth')}
        aim={aim}
        onAim={flight ? undefined : onAim}
        preview={preview}
        before={before}
        flight={flight}
        time={time}
      />
      <div className="slingshot-controls">
        <Control
          name={t('angle')}
          value={aim.angle}
          min={0}
          max={359}
          text={t('angleValue', { degrees: aim.angle })}
          shown={`${aim.angle}°`}
          turns
          disabled={flight !== undefined}
          onChange={(angle) => onAim({ ...aim, angle })}
        />
        <Control
          name={t('power')}
          value={aim.power}
          min={level.power.min}
          max={level.power.max}
          text={t('powerValue', { power: aim.power, max: level.power.max })}
          shown={String(aim.power)}
          note={t('parHint', { par: level.par })}
          disabled={flight !== undefined}
          onChange={(power) => onAim({ ...aim, power })}
        />
        {/* Not `disabled` while it flies: that would drop the keyboard focus. */}
        <Button aria-disabled={flight ? true : undefined} onClick={() => !flight && setFlight(flyProbe(level, aim))}>
          {flight ? t('flying') : t('launch')}
        </Button>
      </div>
    </div>
  );
}

interface ControlProps {
  name: string;
  value: number;
  min: number;
  max: number;
  /** The value in words, for screen readers. */
  text: string;
  shown: string;
  note?: string;
  /** After the largest value comes the smallest, as on a compass. */
  turns?: boolean;
  disabled: boolean;
  onChange(value: number): void;
}

/** A slider, with a button at each end for the last step that a finger can't hit. */
function Control({ name, value, min, max, text, shown, note, turns, disabled, onChange }: ControlProps) {
  const t = useTranslations('story.slingshot');
  const id = useId();
  const step = (by: number) => {
    const next = value + by;
    if (next > max) onChange(turns ? min : max);
    else if (next < min) onChange(turns ? max : min);
    else onChange(next);
  };
  return (
    <div className="slingshot-control">
      <label htmlFor={id}>{name}</label>
      <span className="slingshot-value" aria-hidden="true">{shown}</span>
      <div className="slingshot-slider">
        <button type="button" disabled={disabled} aria-label={t('less', { control: name })} onClick={() => step(-1)}>−</button>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          disabled={disabled}
          aria-valuetext={text}
          onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        />
        <button type="button" disabled={disabled} aria-label={t('more', { control: name })} onClick={() => step(1)}>+</button>
      </div>
      {note && <p className="slingshot-note">{note}</p>}
    </div>
  );
}
