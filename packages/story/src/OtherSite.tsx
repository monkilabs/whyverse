import { useLocale, useTranslations } from 'next-intl';
import { FAMILY } from './addresses';
import { WideDoor } from './WideDoor';

/** The way on to the other site, from the home page and from the end of the last chapter. */
export function OtherSite() {
  const t = useTranslations('home');
  const locale = useLocale();
  const at = `${FAMILY}/${t('other.path')}`;
  return (
    <WideDoor over={t('otherSite')} text={t('other.text')} picture={`${at}/stills/home/door.webp`}>
      <a href={`${at}/${locale}/`}>{t('other.title')}</a>
    </WideDoor>
  );
}
