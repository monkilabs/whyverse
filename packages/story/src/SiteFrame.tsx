import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Brand } from './Brand';
import { ChapterMenu } from './ChapterMenu';
import { LanguageSwitch } from './LanguageSwitch';
import { PageBody } from './PageBody';
import { SiteFoot } from './SiteFoot';
import { SiteName } from './SiteName';
import type { ChapterEntry } from './types';

interface SiteFrameProps {
  /** The chapters of the site, in their order. */
  chapters: readonly Pick<ChapterEntry, 'id'>[];
  children: ReactNode;
}

/** What every page of a site has around its content. The header stays in sight, so the way home is never far. */
export function SiteFrame({ chapters, children }: SiteFrameProps) {
  const t = useTranslations('site');
  const ids = chapters.map(({ id }) => id);
  return (
    <>
      <a className="skip" href="#content">{t('skip')}</a>
      <header className="site-header">
        <Brand />
        <SiteName />
        <ChapterMenu ids={ids} />
        <LanguageSwitch />
      </header>
      <PageBody>
        <main id="content" tabIndex={-1}>{children}</main>
        <SiteFoot ids={ids} />
      </PageBody>
    </>
  );
}
