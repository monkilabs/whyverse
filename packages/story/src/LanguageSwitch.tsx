'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from './navigation';
import { type Locale, routing } from './routing';

/**
 * A language's name in that language: whoever needs it can read it. Written down and not asked of the browser:
 * Safari writes "Čeština" where the built page has "čeština", and React then builds the whole page again.
 */
const NAMES: Record<Locale, string> = { en: 'English', cs: 'čeština' };

export function LanguageSwitch() {
  const t = useTranslations('site');
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t('language')} className="languages">
      <ul>
        {routing.locales.map((locale) => {
          const name = (
            <>
              {locale.toUpperCase()}
              <span className="visually-hidden"> {NAMES[locale]}</span>
            </>
          );
          return (
            <li key={locale} lang={locale}>
              {locale === current ? (
                <span aria-current="true">{name}</span>
              ) : (
                // Not prefetched: few visitors change the language.
                <Link href={pathname} locale={locale} hrefLang={locale} prefetch={false}>{name}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
