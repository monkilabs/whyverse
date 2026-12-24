import { useLocale } from 'next-intl';
import { FAMILY } from './addresses';
import brand from './brand.json';

/** A question mark, made of a world with the Sun behind its shoulder and of its moon. `docs/brand.md` says how to use it. */
export function Sign() {
  const { box, night, day, moon } = brand.sign;
  return (
    <svg className="sign" viewBox={`0 0 ${box} ${box}`} aria-hidden="true">
      <circle className="sign-night" {...night} />
      <path className="sign-day" d={day} />
      <circle className="sign-moon" {...moon} />
    </svg>
  );
}

/** The name of the family, with its sign. It leads to the page where all journeys start. */
export function Brand() {
  const locale = useLocale();
  return (
    // Some screen readers would stop where the italics end, and say two words.
    <a href={`${FAMILY}/#${locale}`} className="brand" aria-label={brand.name}>
      <Sign />
      <span><i>Why</i>verse</span>
    </a>
  );
}
