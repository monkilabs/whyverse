import { useTranslations } from 'next-intl';
import { useOthers } from './useOthers';
import { WideDoor } from './WideDoor';

/** The way on to another site: from the end of the last chapter to one, and from the home page to all of them. */
export function OtherSite({ all = false }: { all?: boolean }) {
  const t = useTranslations('home');
  const others = useOthers();
  return (
    <div className="other-sites">
      {(all ? others : others.slice(0, 1)).map(({ path, href, picture, title, text }) => (
        <WideDoor key={path} over={t('otherSite')} text={text} picture={picture}>
          <a href={href}>{title}</a>
        </WideDoor>
      ))}
    </div>
  );
}
