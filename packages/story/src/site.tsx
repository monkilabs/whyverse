import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { type AbstractIntlMessages, hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { ROOT } from './addresses';
import { cardOf } from './card';
import { OtherSite } from './OtherSite';
import { type Locale, routing } from './routing';
import { SiteFrame } from './SiteFrame';
import type { ChapterEntry, ChapterView, StopNames } from './types';

type Texts = (locale: Locale) => Promise<{ default: AbstractIntlMessages & { stops: Readonly<Record<string, { name: string }>> } }>;

/** One site: its name, its chapters, and where their texts and pages are. */
export interface Site {
  /** Its name in the address and in the visitor's progress. */
  id: string;
  chapters: readonly [ChapterEntry, ...ChapterEntry[]];
  views: Readonly<Record<string, ChapterView>>;
  texts: Readonly<Record<string, Texts>>;
}

/** What the pages may load: only what comes with the site itself. */
const POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "connect-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

export { icons } from './card';
export const viewport: Viewport = { themeColor: '#001219', colorScheme: 'dark' };

const languages = () => routing.locales.map((locale) => ({ locale }));

async function localeOf(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}

/** The route files of a site. Next.js wants each of them to be a file of its own; what they do is the same everywhere. */
export function routesOf(site: Site) {
  return {
    languages,

    async Layout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
      const locale = await localeOf(params);
      return (
        <html lang={locale}>
          <head>
            {process.env.NODE_ENV === 'production' && <meta httpEquiv="Content-Security-Policy" content={POLICY} />}
          </head>
          <body>
            <NextIntlClientProvider>
              <SiteFrame chapters={site.chapters}>{children}</SiteFrame>
            </NextIntlClientProvider>
          </body>
        </html>
      );
    },

    chapters: () => site.chapters.map(({ id }) => ({ chapter: id })),

    /** The names of all stops, for the home page. Only they travel with it, not the chapters' texts. */
    async stops(params: Promise<{ locale: string }>): Promise<StopNames> {
      const locale = await localeOf(params);
      return Object.fromEntries(await Promise.all(Object.entries(site.texts).map(async ([chapter, texts]) => {
        const { stops } = (await texts(locale)).default;
        return [chapter, Object.entries(stops).map(([id, { name }]) => ({ id, name }))] as const;
      })));
    },

    async homeMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
      const locale = await localeOf(params);
      const t = await getTranslations('site');
      return cardOf({ site: site.id, locale, path: '', title: t('name'), description: t('description'), picture: '/share.jpg' });
    },

    async chapterMetadata({ params }: { params: Promise<{ locale: string; chapter: string }> }): Promise<Metadata> {
      const locale = await localeOf(params);
      const { chapter } = await params;
      const t = await getTranslations();
      return cardOf({
        site: site.id,
        locale,
        path: `${chapter}/`,
        title: `${t(`chapters.${chapter}.title`)} · ${t('site.name')}`,
        description: t(`chapters.${chapter}.question`),
        picture: `/${site.id}/stills/${chapter}/cover.webp`,
      });
    },

    async ChapterPage({ params }: { params: Promise<{ locale: string; chapter: string }> }) {
      const locale = await localeOf(params);
      const { chapter } = await params;
      const View = site.views[chapter];
      const texts = site.texts[chapter];
      if (!View || !texts) notFound();
      const [messages, story, t] = await Promise.all([getMessages(), texts(locale), getTranslations('chapters')]);
      const next = site.chapters[site.chapters.findIndex(({ id }) => id === chapter) + 1];
      return (
        // Only this chapter's texts travel with its page.
        <NextIntlClientProvider messages={{ ...messages, story: story.default }}>
          <View next={next && { href: `/${next.id}`, title: t(`${next.id}.title`), question: t(`${next.id}.question`), picture: `${ROOT}/stills/${next.id}/cover.webp` }} />
          {!next && <OtherSite />}
        </NextIntlClientProvider>
      );
    },
  };
}
