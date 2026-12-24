import { defineRouting } from 'next-intl/routing';

/** Every address starts with its language: a static site has no server that could choose one. */
export const routing = defineRouting({ locales: ['en', 'cs'], defaultLocale: 'en', localePrefix: 'always' });

export type Locale = (typeof routing.locales)[number];
