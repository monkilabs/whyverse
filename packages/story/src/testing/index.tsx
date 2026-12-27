/**
 * What the tests of every chapter and home page need: a page around the thing to test,
 * and the parts of a browser that jsdom lacks. Test files import it as `@story/testing`.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { type AbstractIntlMessages, NextIntlClientProvider } from 'next-intl';
import type { ReactElement } from 'react';
import cs from '../../content/cs.json';
import en from '../../content/en.json';
import type { Locale } from '../routing';
import { SiteFrame } from '../SiteFrame';

/** The labels that all sites share: buttons, headings of lists, and so on. */
export const SHARED: Record<Locale, AbstractIntlMessages> = { en, cs };

/** Joins catalogs as `requestConfig` does: what a site says comes on top of what all sites say. */
export function messagesOf(locale: Locale, site: AbstractIntlMessages = {}, story?: AbstractIntlMessages): AbstractIntlMessages {
  const both = { ...SHARED[locale] };
  for (const [key, value] of Object.entries(site)) {
    const shared = both[key];
    both[key] = typeof shared === 'object' && typeof value === 'object' ? { ...shared, ...value } : value;
  }
  return story ? { ...both, story } : both;
}

/** The element with its texts around it. Fails the test when a text is missing. */
export function withTexts(element: ReactElement, locale: Locale, messages: AbstractIntlMessages) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC" onError={(error) => { throw error; }}>
      {element}
    </NextIntlClientProvider>
  );
}

export const renderPage = (element: ReactElement, locale: Locale, messages: AbstractIntlMessages) => render(withTexts(element, locale, messages));

/** A page as a visitor gets it: with the site's header and footer around it. The address is the home page's, unless a test says another. */
export const renderInFrame = (element: ReactElement, chapters: readonly { id: string }[], locale: Locale, messages: AbstractIntlMessages, address = `/${locale}`) =>
  renderPage(<PathnameContext value={address}><SiteFrame chapters={chapters}>{element}</SiteFrame></PathnameContext>, locale, messages);

/** Media queries, which jsdom lacks, and layout, of which it has none: every section says where a test puts it. */
export function installBrowser({ reducedMotion = false }: { reducedMotion?: boolean } = {}) {
  window.matchMedia = ((media: string) => ({
    media,
    matches: media.includes('prefers-reduced-motion') && media.includes('reduce') === reducedMotion,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  Element.prototype.scrollIntoView = () => undefined;
}

export interface Play {
  /** What the open level says about itself, controls included. */
  bench: HTMLElement;
  /** The slider with this label. */
  dial(label: string): HTMLInputElement;
  /** Moves a slider. A dial with given values counts them from 0 at the left end. Wrap it in `act`. */
  set(label: string, value: number): void;
  choose(option: string): Promise<void>;
  check(): Promise<void>;
  /** The hint after a miss, or an empty text. */
  hint(): string;
  won(): boolean;
}

const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;

/** Opens a level of a minigame built on `LabGame` by its title, as the visitor reads it, and starts it. */
export async function playLevel(title: string, labels: { start: string; check: string; won: string }): Promise<Play> {
  const user = userEvent.setup();
  const game = document.querySelector<HTMLElement>('#game') ?? document.body;
  // Each level is a button that starts with its title. Behind it may come its stars.
  await user.click(within(game).getByRole('button', { name: (name) => name.startsWith(title) }));
  await user.click(within(game).getByRole('button', { name: labels.start }));
  const dial = (label: string) => within(game).getByRole<HTMLInputElement>('slider', { name: label });
  return {
    bench: game,
    dial,
    set(label, value) {
      const input = dial(label);
      setter?.call(input, String(value));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    },
    choose: (option) => user.click(within(game).getByRole('radio', { name: option })),
    check: () => user.click(within(game).getByRole('button', { name: labels.check })),
    // A dial's value is a status too, but not what the visitor is told after a check.
    hint: () => within(game).queryAllByRole('status').filter((status) => status.tagName !== 'OUTPUT').map((status) => status.textContent ?? '').join(' ').trim(),
    won: () => screen.queryByText(labels.won) !== null,
  };
}
