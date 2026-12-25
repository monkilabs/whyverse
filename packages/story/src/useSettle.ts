'use client';

import { useEffect } from 'react';
import { onPageScroll, scrolled, scroller, scrollPage } from './pageScroll';

/** How close to a start the page has to come to rest, as a share of the window's height. */
const NEAR = 0.22;
/** So long after the last movement the page is at rest. A wheel turns in jerks that are shorter than this apart. */
const REST = 170;
const KEYS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '];

/**
 * Where a page that came to rest should settle: on the nearest start within reach, if there is one.
 * It has to lie ahead of the visitor, or they have to have passed it just now. A start they are leaving doesn't pull them back.
 */
export function settleAt(starts: readonly number[], from: number, to: number, reach: number): number | undefined {
  const way = Math.sign(to - from);
  return starts
    .filter((start) => way !== 0 && Math.abs(start - to) <= reach && (start - from) * way > 1)
    .sort((a, b) => Math.abs(a - to) - Math.abs(b - to))[0];
}

/** Where the page has to be scrolled to for each section to stand exactly in its place. */
function startsOf(ids: readonly string[]): number[] {
  const pixels = (length: string) => parseFloat(length) || 0;
  const part = scroller();
  const head = pixels(getComputedStyle(part ?? document.documentElement).scrollPaddingTop) + (part?.getBoundingClientRect().top ?? 0);
  const end = part ? part.scrollHeight - part.clientHeight : document.documentElement.scrollHeight - innerHeight;
  return ids.flatMap((id) => {
    const section = document.getElementById(id);
    return section ? [Math.min(end, section.getBoundingClientRect().top + scrolled() - head - pixels(getComputedStyle(section).scrollMarginTop))] : [];
  });
}

/**
 * When the visitor scrolls and stops near the start of a section, the page eases there.
 * Only a wheel, a finger or a key for scrolling counts. A page that moved for another reason, such as a link, a search
 * or the focus, is where it should be.
 */
export function useSettle(ids: readonly string[], moving: boolean): void {
  useEffect(() => {
    if (!moving) return;
    let from: number | null = null;
    // The browser scrolls at once and tells about the wheel later, so the page can already be at the new place by then.
    let seen = scrolled();
    let rest = 0;
    let fingers = 0;
    const settle = () => {
      if (from === null || fingers > 0) return;
      const now = scrolled();
      const start = settleAt([0, ...startsOf(ids)], from, now, innerHeight * NEAR);
      from = null;
      // Somebody who has zoomed in is looking at something.
      if (start === undefined || Math.abs(start - now) < 2 || (window.visualViewport?.scale ?? 1) > 1.01) return;
      scrollPage({ top: start, behavior: 'smooth' });
    };
    const later = () => {
      clearTimeout(rest);
      if (from !== null) rest = window.setTimeout(settle, REST);
    };
    const begin = () => {
      from ??= seen;
      later();
    };
    const onScroll = () => {
      seen = scrolled();
      later();
    };
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY !== 0 && !event.ctrlKey) begin();
    };
    const onTouch = (event: TouchEvent) => {
      fingers = event.touches.length;
      if (event.type === 'touchmove') begin();
      else later();
    };
    const onKey = (event: KeyboardEvent) => {
      if (KEYS.includes(event.key)) begin();
    };
    const touches = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const;
    addEventListener('wheel', onWheel, { passive: true });
    addEventListener('keydown', onKey);
    const stopListening = onPageScroll(onScroll);
    for (const touch of touches) addEventListener(touch, onTouch, { passive: true });
    return () => {
      clearTimeout(rest);
      removeEventListener('wheel', onWheel);
      removeEventListener('keydown', onKey);
      stopListening();
      for (const touch of touches) removeEventListener(touch, onTouch);
    };
  }, [ids, moving]);
}
