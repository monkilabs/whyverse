import type { Fact } from '@learning';
import type { Detail, Piece, Side, Story, Style } from './types';

export type Source = Fact['source'];
export const source = (title: string, url: string): Source => ({ title, url });

interface Options {
  /** Scientists still argue about it. */
  open?: boolean;
  found?: string;
  spot?: [number, number];
  wide?: true;
}

/** Makes facts, pieces and details whose sources were all read on the same day, such as `2026-12-23`. */
export function checkedOn(checked: string) {
  const fact = (id: string, from: Source, { open = false }: Options = {}): Fact => ({
    id,
    source: from,
    checked,
    certainty: open ? 'open' : 'settled',
  });
  /** One piece of text on the page: what it says is in the texts, under its ID. */
  const piece = (id: string, from: Source, style: Style, side: Side, options: Options = {}): Piece => ({
    fact: fact(id, from, options),
    style,
    side,
    ...(options.spot && { spot: options.spot }),
    ...(options.wide && { wide: options.wide }),
    ...(options.found && { found: options.found }),
  });
  /** One of the facts that a stop keeps for whoever wants more. */
  const detail = (id: string, from: Source, options: Options = {}): Detail => ({
    fact: fact(id, from, options),
    ...(options.found && { found: options.found }),
  });
  return { fact, piece, detail };
}

/** Every fact of a chapter, for the audit. */
export const factsOf = (story: Story): Fact[] => [...story.stops.flatMap(({ pieces, more = [] }) => [...pieces, ...more].map((each) => each.fact)), story.gameFact];

/** New for two years from the day it was found. Both are days such as `2026-12-23`. */
export function isNew(found: string | undefined, today: string): boolean {
  if (!found) return false;
  // Days as text sort like days, so the year can simply be raised by two.
  const until = `${Number(found.slice(0, 4)) + 2}${found.slice(4)}`;
  return found <= today && today < until;
}
