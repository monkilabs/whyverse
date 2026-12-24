'use client';

import { useEffect, useState, type RefObject } from 'react';

/** The stop that the reading line is in: the last one that starts above it. Before the first one, it is the first. */
export function stopAt<Id extends string>(sections: readonly { id: Id; top: number }[], line: number): Id | undefined {
  return (sections.findLast(({ top }) => top <= line) ?? sections[0])?.id;
}

/** From this width on, the words stand on both sides of the picture. The style sheet has the same number. */
export const WIDE = 900;

/** On a phone the picture has the upper half, so people read lower down. */
const readingLine = () => innerHeight * (innerWidth < WIDE ? 0.7 : 0.5);

/**
 * The stop the visitor is at. Works it out from where the sections are now, each time the page moves.
 * An observer that only tells what changed gets lost when somebody turns round at the border of two sections.
 */
export function useCurrentStop(root: RefObject<HTMLElement | null>, stops: readonly [string, ...string[]]): string {
  const [current, setCurrent] = useState(stops[0]);
  useEffect(() => {
    let waiting = 0;
    const look = () => {
      waiting = 0;
      const sections = stops.flatMap((id) => {
        const section = root.current?.querySelector(`#${id}`);
        return section ? [{ id, top: section.getBoundingClientRect().top }] : [];
      });
      setCurrent(stopAt(sections, readingLine()) ?? stops[0]);
    };
    const later = () => {
      waiting ||= requestAnimationFrame(look);
    };
    look();
    addEventListener('scroll', later, { passive: true });
    addEventListener('resize', later);
    return () => {
      cancelAnimationFrame(waiting);
      removeEventListener('scroll', later);
      removeEventListener('resize', later);
    };
  }, [root, stops]);

  // The address follows, once the page has come to rest. So a reload or a shared link opens the same place.
  useEffect(() => {
    let rest = 0;
    const settle = () => {
      const atStart = scrollY < innerHeight * 0.4;
      const passed = (document.getElementById('game')?.getBoundingClientRect().top ?? Infinity) <= readingLine();
      const hash = atStart ? '' : `#${passed ? 'game' : current}`;
      if (location.hash !== hash) history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
    };
    const later = () => {
      clearTimeout(rest);
      rest = window.setTimeout(settle, 500);
    };
    later();
    addEventListener('scroll', later, { passive: true });
    return () => {
      clearTimeout(rest);
      removeEventListener('scroll', later);
    };
  }, [current]);

  // Left and right turn the page: from the introduction through all stops to the minigame, and back.
  useEffect(() => {
    const turnPage = (event: KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      const busy = event.target instanceof Element && event.target.closest('input, select, textarea, [role="radiogroup"], .game, .more');
      if (!step || busy || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const pages = [...stops, 'game'].flatMap((id) => document.getElementById(id) ?? []);
      const open = pages.findLastIndex((page) => page.getBoundingClientRect().top <= readingLine());
      const next = pages[open + step];
      if (next) next.scrollIntoView();
      else if (step < 0) scrollTo({ top: 0 });
    };
    addEventListener('keydown', turnPage);
    return () => removeEventListener('keydown', turnPage);
  }, [stops]);

  return current;
}
