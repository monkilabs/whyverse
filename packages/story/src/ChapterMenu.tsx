'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { ROOT } from './addresses';
import { Link, usePathname } from './navigation';

/**
 * All chapters of the site, one press away on every page. In a chapter, the menu's button says which one it is.
 * It is a `details` element, so it also opens before any script runs, and without scripts.
 */
export function ChapterMenu({ ids }: { ids: readonly string[] }) {
  const t = useTranslations('site');
  const text = useTranslations('chapters');
  const pathname = usePathname();
  const here = ids.findIndex((id) => pathname.split('/')[1] === id);
  const id = ids[here];
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const { current: details } = menu;
    if (!details) return;
    const close = () => {
      details.open = false;
    };
    // Escape goes back to the button. A press or the focus somewhere else stays there.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !details.open) return;
      close();
      details.querySelector('summary')?.focus();
    };
    const onElsewhere = (event: Event) => {
      if (event.target instanceof Node && !details.contains(event.target)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onElsewhere);
    document.addEventListener('focusin', onElsewhere);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onElsewhere);
      document.removeEventListener('focusin', onElsewhere);
    };
  }, []);

  const close = () => {
    if (menu.current) menu.current.open = false;
  };

  return (
    <nav aria-label={t('chapters')} className="menu">
      <details ref={menu}>
        <summary>
          {id ? (
            <>
              <span className="visually-hidden">{t('chapters')}: </span>
              <span className="menu-number">{here + 1}</span>
              <span className="menu-here">{text(`${id}.title`)}</span>
            </>
          ) : (
            <span className="menu-here">{t('chapters')}</span>
          )}
        </summary>
        <div className="menu-panel">
          <ol>
            {ids.map((each, index) => (
              <li key={each}>
                {/* Not loaded while the menu is closed. */}
                <img src={`${ROOT}/stills/${each}/cover.webp`} alt="" loading="lazy" width={1200} height={800} />
                <span className="menu-number" aria-hidden="true">{index + 1}</span>
                <Link href={`/${each}`} aria-current={each === id ? 'page' : undefined} onClick={close}>{text(`${each}.title`)}</Link>
              </li>
            ))}
          </ol>
        </div>
      </details>
    </nav>
  );
}
