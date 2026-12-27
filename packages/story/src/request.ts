import { getRequestConfig } from 'next-intl/server';
import { type AbstractIntlMessages, hasLocale } from 'next-intl';
import { type Locale, routing } from './routing';

type Tree = { [key: string]: string | Tree };

const merge = (base: Tree, over: Tree): Tree =>
  Object.entries(over).reduce((all, [key, value]) => {
    const before = all[key];
    return { ...all, [key]: typeof before === 'object' && typeof value === 'object' ? merge(before, value) : value };
  }, base);

/** The texts that every page of a site has: those that all sites share, and the site's own. */
export const requestConfig = (own: (locale: Locale) => Promise<{ default: AbstractIntlMessages }>) =>
  getRequestConfig(async ({ requestLocale }) => {
    const wanted = await requestLocale;
    const locale = hasLocale(routing.locales, wanted) ? wanted : routing.defaultLocale;
    const [shared, site] = await Promise.all([import(`../content/${locale}.json`), own(locale)]);
    return { locale, messages: merge(shared.default as Tree, site.default as Tree), timeZone: 'UTC' };
  });
