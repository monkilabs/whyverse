'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from './navigation';
import { onPageScroll, scrolled, scroller } from './pageScroll';

/**
 * Everything below the header. On a touch screen it scrolls by itself, so the browser knows neither where
 * a new page starts nor where the visitor was on the one they go back to. This part does.
 */
export function PageBody({ children }: { children: ReactNode }) {
  const path = usePathname();
  const open = useRef(path);
  const places = useRef(new Map<string, number>());
  const goesBack = useRef(false);

  useEffect(() => {
    let address = location.pathname;
    const stopListening = onPageScroll(() => {
      address = location.pathname;
      places.current.set(open.current, scrolled());
    });
    const onPopState = () => {
      // A link inside the page also gets here. It stays on the page.
      goesBack.current = location.pathname !== address;
    };
    addEventListener('popstate', onPopState);
    return () => {
      stopListening();
      removeEventListener('popstate', onPopState);
    };
  }, []);

  useLayoutEffect(() => {
    if (open.current === path) return;
    open.current = path;
    const back = goesBack.current;
    goesBack.current = false;
    const named = location.hash && document.getElementById(location.hash.slice(1));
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
