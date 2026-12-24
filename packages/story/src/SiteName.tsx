import { useTranslations } from 'next-intl';
import { ROOT } from './addresses';
import { Link } from './navigation';

/** The sign and the name of this journey. They lead to its home page. */
export function SiteName() {
  const t = useTranslations('site');
  return (
    <Link href="/" className="site-name">
      <img src={`${ROOT}/sign.svg`} alt="" width={64} height={64} />
      <span>{t('name')}</span>
    </Link>
  );
}
