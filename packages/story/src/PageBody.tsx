'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from './navigation';
import { onPageScroll, scrolled, scroller } from './pageScroll';

/** The place in the page that the address names. */
const namedPlace = () => (location.hash ? document.getElementById(location.hash.slice(1)) : null);

/**
 * Everything below the header. On a touch screen it scrolls by itself, so the browser knows neither where
 * a new page starts nor where the visitor was on the one they go back to. This part does.
 */
export function PageBody({ children }: { children: ReactNode }) {
  const path = usePathname();
  const open = useRef(path);
  const places = useRef(new Map<string, number>());
  const goesBack = useRef(false);
  const address = useRef('');

  useEffect(() => {
    address.current = location.pathname;
    const stopListening = onPageScroll(() => places.current.set(open.current, scrolled()));
    const onPopState = () => {
      // A link inside the page also gets here. It stays on the page.
      goesBack.current = location.pathname !== address.current;
    };
    addEventListener('popstate', onPopState);
    return () => {
      stopListening();
      removeEventListener('popstate', onPopState);
    };
  }, []);

  // An address can name a place. The page opens right there, and glides only from then on (`data-started` in base.css).
  useEffect(() => {
    let moved = false;
    let waiting = 0;
    const onMove = () => {
      moved = true;
    };
    // Letters and the marks of new facts have come in since the browser went there, and moved the place a little.
    // The marks come right after the page has started, so this waits for the next frame.
    const start = () => {
      waiting = requestAnimationFrame(() => {
        if (!moved) namedPlace()?.scrollIntoView({ behavior: 'instant' });
        document.documentElement.dataset['started'] = '';
      });
    };
    addEventListener('wheel', onMove, { passive: true });
    addEventListener('touchmove', onMove, { passive: true });
    if (document.readyState === 'complete') start();
    else addEventListener('load', start, { once: true });
    return () => {
      cancelAnimationFrame(waiting);
      removeEventListener('wheel', onMove);
      removeEventListener('touchmove', onMove);
      removeEventListener('load', start);
    };
  }, []);

  useLayoutEffect(() => {
    if (open.current === path) return;
    open.current = path;
    address.current = location.pathname;
    const back = goesBack.current;
    goesBack.current = false;
    const named = namedPlace();
    if (named && scroller()) named.scrollIntoView({ behavior: 'instant' });
    else scroller()?.scrollTo({ top: back ? places.current.get(path) : 0, behavior: 'instant' });
  }, [path]);

  return (
    <div className="site-scroll">
      <span id="top" />
      {children}
    </div>
  );
}
