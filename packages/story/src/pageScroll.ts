/** What scrolls when the page doesn't: on a touch screen, the part below the header (`.site-scroll` in base.css). */
export function scroller(): Element | null {
  const part = document.querySelector('.site-scroll');
  return part && getComputedStyle(part).overflowY === 'auto' ? part : null;
}

/** How far the visitor has scrolled. */
export const scrolled = () => scroller()?.scrollTop ?? scrollY;

export const scrollPage = (to: ScrollToOptions) => (scroller() ?? window).scrollTo(to);

/** Calls back whenever the page moves, whichever part of it scrolls. Returns the way to stop. */
export function onPageScroll(listener: () => void): () => void {
  // A part that scrolls tells only those who listen on the way down to it.
  const options = { passive: true, capture: true };
  addEventListener('scroll', listener, options);
  return () => removeEventListener('scroll', listener, options);
}
