import { useLocale, useMessages, useTranslations } from 'next-intl';
import { FAMILY } from './addresses';

export interface Other {
  /** The folder it lives in, beside this site. */
  path: string;
  href: string;
  sign: string;
  picture: string;
  title: string;
  text: string;
}

/** The other sites of the family, in this language. A site's texts name them, the one to go on to first. */
export function useOthers(): Other[] {
  const t = useTranslations('home.other');
  const locale = useLocale();
  const { home } = useMessages() as unknown as { home: { other: Record<string, unknown> } };
  return Object.keys(home.other).map((path) => ({
    path,
    href: `${FAMILY}/${path}/${locale}/`,
    sign: `${FAMILY}/${path}/sign.svg`,
    picture: `${FAMILY}/${path}/stills/home/door.webp`,
    title: t(`${path}.title`),
    text: t(`${path}.text`),
  }));
}
