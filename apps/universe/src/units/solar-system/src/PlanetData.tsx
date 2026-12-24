'use client';

import type { ComponentType, CSSProperties } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import type { Planet, PlanetId } from '../contract';
import { EARTH_DIAMETER_KM, jumpHeight, PLANETS } from './planets';

const HOURS_PER_DAY = 24;
const DAYS_PER_YEAR = 365.25;

/** The numbers of one planet, as something of its own for its stop. */
export function planetStop(id: PlanetId): ComponentType {
  const planet = PLANETS.find((candidate) => candidate.id === id);
  if (!planet) throw new Error(`No planet is called ${id}`);
  return function Numbers() {
    return <PlanetData planet={planet} />;
  };
}

/** The planet in a few numbers, each one compared with something the visitor knows. */
export function PlanetData({ planet }: { planet: Planet }) {
  const t = useTranslations('story.data');
  const format = useFormatter();
  /** One decimal where it still says something: 11.9, but 164. */
  const short = (value: number) => (value < 20 ? Math.round(value * 10) / 10 : Math.round(value));

  const day =
    planet.dayHours < 2 * HOURS_PER_DAY
      ? t('hours', { n: planet.dayHours })
      : t('days', { n: Math.round(planet.dayHours / HOURS_PER_DAY) });
  const year =
    planet.yearDays < 2 * DAYS_PER_YEAR
      ? t('days', { n: Math.round(planet.yearDays) })
      : t('years', { n: short(planet.yearDays / DAYS_PER_YEAR) });
  const width =
    planet.id === 'earth'
      ? t('widthEarth', { km: format.number(EARTH_DIAMETER_KM) })
      : t('widthValue', { times: format.number(planet.diameterKm / EARTH_DIAMETER_KM, planet.diameterKm < EARTH_DIAMETER_KM ? { maximumFractionDigits: 2 } : { maximumFractionDigits: 1 }) });

  return (
    <dl className="planet-data">
      <div><dt>{t('width')}</dt><dd>{width}</dd></div>
      <div><dt>{t('day')}</dt><dd>{day}</dd></div>
      <div><dt>{t('year')}</dt><dd>{year}</dd></div>
      <div><dt>{t('moons')}</dt><dd>{format.number(planet.moons)}</dd></div>
      <div className="planet-data-jump">
        <dt>{t('jump')}</dt>
        {planet.solidGround ? (
          <dd>
            <Jumper gravity={planet.gravity} />
            {t('jumpValue', { cm: Math.round(jumpHeight(planet.gravity)) })}
            <small>{t('jumpNote')}</small>
          </dd>
        ) : (
          <dd><small>{t('noGround')}</small></dd>
        )}
      </div>
    </dl>
  );
}

/** A dot that jumps as you would there: as high, on a small scale, and in real time. */
function Jumper({ gravity }: { gravity: number }) {
  const metres = jumpHeight(gravity) / 100;
  const secondsUp = Math.sqrt((2 * metres) / gravity);
  const style = { '--jump-height': `${(metres * 36).toFixed(1)}px`, '--jump-up': `${secondsUp.toFixed(2)}s` } as CSSProperties;
  return <span className="jumper" style={style} aria-hidden="true" />;
}
