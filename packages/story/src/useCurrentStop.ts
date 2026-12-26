'use client';

import { useEffect, useState, type RefObject } from 'react';
import { onPageScroll, scrolled, scrollPage } from './pageScroll';

/** The stop that the reading line is in: the last one that starts above it. Before the first one, it is the first. */
export function stopAt<Id extends string>(sections: readonly { id: Id; top: number }[], line: number): Id | undefined {
  return (sections.findLast(({ top }) => top <= line) ?? sections[0])?.id;
}

/** From this width on, the words stand on both sides of the picture. The style sheet has the same number. */
export const WIDE = 1200;

/** Where people read. */
const readingLine = () => innerHeight * 0.5;

interface Section {
  /** Whose picture belongs to it. */
  id: string;
  /** Where on the screen it starts, and where its words do. On a phone the picture is between the two. */
  top: number;
  words: number;
}

/** The part of the screen that the picture has on a phone, and the height of the screen. */
interface Room {
  top: number;
  bottom: number;
  height: number;
}

/**
 * Whose picture a phone shows. A stop brings its own picture up with it, and its words then slide over it.
 * There is only one picture, so it changes while nobody sees it: once the words of a stop hide it, and before the next stop comes in.
 */
export function pictureAt(sections: readonly Section[], { top, bottom, height }: Room): Section | undefined {
  const here = Math.max(0, sections.findLastIndex((section) => section.top <= bottom + height * 0.1));
  const next = sections[here + 1];
  const hidden = (sections[here]?.words ?? top) < top;
  return next && hidden && next.top < height * 1.15 ? next : sections[here];
}

export interface Picture {
  stop: string;
  /** How far down the chapter it comes in. Unknown until the page has been measured: then it is there from the start. */
  from: number | undefined;
  /** Words hide all of it. */
  hidden: boolean;
}

export interface Place {
  /** The stop that the visitor is at. */
  current: string;
  picture: Picture;
}

/**
 * The stop the visitor is at. Works it out from where the sections are now, each time the page moves.
 * An observer that only tells what changed gets lost when somebody turns round at the border of two sections.
 */
export function useCurrentStop(root: RefObject<HTMLElement | null>, stops: readonly [string, ...string[]]): Place {
  const [current, setCurrent] = useState(stops[0]);
  const [picture, setPicture] = useState<Picture>({ stop: stops[0], from: undefined, hidden: false });
  useEffect(() => {
    let waiting = 0;
    const look = () => {
      waiting = 0;
      const sections = stops.flatMap((id) => {
        const section = root.current?.querySelector(`#${id}`);
        const words = section?.querySelector('h2');
        return section && words ? [{ id, top: section.getBoundingClientRect().top, words: words.getBoundingClientRect().top }] : [];
      });
      const at = stopAt(sections, readingLine()) ?? stops[0];
      setCurrent(at);

      const scene = root.current?.querySelector<HTMLElement>('.voyage-scene');
      let now: Picture = { stop: at, from: undefined, hidden: false };
      if (innerWidth < WIDE && scene) {
        const top = parseFloat(getComputedStyle(scene).top) || 0;
        const opening = root.current?.querySelector('.opening');
        // The introduction has the picture of the first stop.
        const before = opening ? [{ id: stops[0], top: opening.getBoundingClientRect().top, words: opening.querySelector('h1')?.getBoundingClientRect().top ?? 0 }] : [];
        const shown = pictureAt([...before, ...sections], { top, bottom: top + scene.offsetHeight, height: innerHeight });
        if (shown) {
          const from = Math.round(shown.top - (root.current?.getBoundingClientRect().top ?? 0));
          now = { stop: shown.id, from, hidden: shown.words < top };
        }
      }
      setPicture((last) => (last.stop === now.stop && last.from === now.from && last.hidden === now.hidden ? last : now));
    };
    const later = () => {
      waiting ||= requestAnimationFrame(look);
    };
    look();
    const stopListening = onPageScroll(later);
    addEventListener('resize', later);
    // An answer that opens moves everything below it.
    const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(later);
    if (root.current) sizes?.observe(root.current);
    return () => {
      cancelAnimationFrame(waiting);
      stopListening();
      removeEventListener('resize', later);
      sizes?.disconnect();
    };
  }, [root, stops]);

  // The address follows, once the page has come to rest. So a reload or a shared link opens the same place.
  useEffect(() => {
    let rest = 0;
    const settle = () => {
      const atStart = scrolled() < innerHeight * 0.4;
      const passed = (document.getElementById('game')?.getBoundingClientRect().top ?? Infinity) <= readingLine();
      const hash = atStart ? '' : `#${passed ? 'game' : current}`;
      if (location.hash !== hash) history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
    };
    const later = () => {
      clearTimeout(rest);
      rest = window.setTimeout(settle, 500);
    };
    later();
    const stopListening = onPageScroll(later);
    return () => {
      clearTimeout(rest);
      stopListening();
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
      else if (step < 0) scrollPage({ top: 0 });
    };
    addEventListener('keydown', turnPage);
    return () => removeEventListener('keydown', turnPage);
  }, [stops]);

  return { current, picture };
}
