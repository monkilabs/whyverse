import { useLocale, useTranslations } from 'next-intl';
import { FAMILY } from './addresses';
import { Brand } from './Brand';
import brand from './brand.json';
import { Link } from './navigation';
import { SiteName } from './SiteName';

const { maker } = brand;

/** The end of every page: whose page it is, where to go on, and what a visitor can rely on. */
export function SiteFoot({ ids }: { ids: readonly string[] }) {
  const t = useTranslations('site');
  const home = useTranslations('home');
  const text = useTranslations('chapters');
  const locale = useLocale();
  const other = `${FAMILY}/${home('other.path')}`;
  return (
    <footer className="site-foot">
      <div className="foot-columns">
        <div className="foot-about">
          <Brand />
          <p className="foot-line">{t('about')}</p>
          {/* No element has this name: the browser itself takes it for the top of the page. */}
          <a href="#top" className="foot-top">{t('top')}</a>
        </div>
        <nav aria-labelledby="foot-chapters" className="foot-chapters">
          <h2 id="foot-chapters">{t('chapters')}</h2>
          <ol>
            {ids.map((id) => (
              <li key={id}><Link href={`/${id}`}>{text(`${id}.title`)}</Link></li>
            ))}
          </ol>
        </nav>
        <nav aria-labelledby="foot-journeys" className="foot-journeys">
          <h2 id="foot-journeys">{t('journeys')}</h2>
          <ul>
            <li>
              <SiteName />
              <p>{t('description')}</p>
            </li>
            <li>
              <a href={`${other}/${locale}/`} className="site-name">
                <img src={`${other}/sign.svg`} alt="" loading="lazy" width={64} height={64} />
                <span>{home('other.title')}</span>
              </a>
              <p>{home('other.text')}</p>
            </li>
          </ul>
        </nav>
        <div className="foot-promises">
          <h2>{t('promises')}</h2>
          <ul>
            <li>{t('sources')}</li>
            <li>{home('privacy')}</li>
            <li>{home('credits')}</li>
          </ul>
        </div>
      </div>
      <div className="foot-row">
        <ul className="foot-links">
          <li><a href={`${FAMILY}/#${locale}`}>{t('family')}</a></li>
          <li><a href={brand.code}>{t('code')}</a></li>
        </ul>
        <a href={maker.address} className="foot-maker">
          <span>© {maker.since} {maker.name}</span>
          <svg viewBox={maker.box} aria-hidden="true"><path d={maker.logo} /></svg>
        </a>
      </div>
      {/* The name once more, as wide as the page. Where the type is 100 high, it is 401 wide, with a little air on both sides. */}
      <svg className="foot-word" viewBox="8 2 389 101" aria-hidden="true">
        <text x="0" y="78" textLength="401"><tspan fontStyle="italic">Why</tspan>verse</text>
      </svg>
    </footer>
  );
}
