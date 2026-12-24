import type { Metadata } from 'next';
import { FAMILY } from './addresses';
import brand from './brand.json';
import { type Locale, routing } from './routing';

/** The signs in the browser's tab and on a phone's home screen. They lie beside the sites. */
export const icons: Metadata['icons'] = {
  icon: [
    { url: `${FAMILY}/icon.svg`, type: 'image/svg+xml' },
    { url: `${FAMILY}/icon-48.png`, type: 'image/png', sizes: '48x48' },
  ],
  apple: `${FAMILY}/apple-touch-icon.png`,
};

interface PageCard {
  site: string;
  locale: Locale;
  /** The page inside its site and language, such as `stars/`. */
  path: string;
  title: string;
  description: string;
  picture: string;
}

/** What search engines and shared links show. The addresses are the public ones, wherever this build lies. */
export function cardOf({ site, locale, path, title, description, picture }: PageCard): Metadata {
  const at = (language: Locale) => `/${site}/${language}/${path}`;
  return {
    metadataBase: new URL(brand.address),
    title: `${title} · ${brand.name}`,
    description,
    icons,
    alternates: { canonical: at(locale), languages: Object.fromEntries(routing.locales.map((language) => [language, at(language)])) },
    openGraph: { type: 'website', siteName: brand.name, locale, url: at(locale), title, description, images: picture },
    twitter: { card: 'summary_large_image' },
  };
}
