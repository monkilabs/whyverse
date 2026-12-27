/** What the acceptance tests of the chapters share: a chapter on its page, and a level played to its end. */
import { act, screen, within } from '@testing-library/react';
import type { AbstractIntlMessages } from 'next-intl';
import type { Judge, Settings } from '@story/lab/contract';
import type { Locale } from '@story/routing';
import { installBrowser, messagesOf, playLevel, renderPage, type Play } from '@story/testing';
import storyCs from '@story/content/cs.json';
import storyEn from '@story/content/en.json';
import type { ChapterView } from '@story/types';
import cs from './content/cs.json';
import en from './content/en.json';

const SITE = { en, cs };
const BUTTONS = { en: storyEn.game, cs: storyCs.game };

/** Puts a chapter on a page, with the texts of the site around it. */
export function openChapter(View: ChapterView, texts: Record<Locale, AbstractIntlMessages>, locale: Locale = 'en') {
  installBrowser();
  return renderPage(<View />, locale, messagesOf(locale, SITE[locale], texts[locale]));
}

/** The names of the stops and then the title of the minigame, as the page shows them. */
export const headingsOnPage = () => screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent);

/** The titles of the minigame's levels, as the page lists them. */
export const levelsOnPage = () =>
  within(screen.getByRole('navigation', { name: 'Levels' })).getAllByRole('button').map(({ textContent }) => textContent);

/** The texts of a minigame, as every chapter has them under `game`. */
interface GameTexts {
  check?: string;
  controls: Record<string, string>;
  options?: Record<string, string>;
  levels: Record<string, { title: string }>;
}

/** What the visitor reads after a check. */
export interface Answer {
  won: boolean;
  says: string;
}

/** Opens a level of the chapter on the page. */
export function openLevel(level: string, game: GameTexts, locale: Locale = 'en') {
  const { start, check, won } = BUTTONS[locale];
  return playLevel(game.levels[level]!.title, { start, check: game.check ?? check, won });
}

export async function checkIt(play: Play): Promise<Answer> {
  await play.check();
  return { won: play.won(), says: play.hint() };
}

type Place = { value: number | string; put: () => void | Promise<void> };

/** Every place of a control that the level shows, or none when it doesn't show it. */
function placesOf(play: Play, game: GameTexts, id: string, list?: readonly number[]): Place[] {
  const label = game.controls[id]!;
  const dial = within(play.bench).queryByRole<HTMLInputElement>('slider', { name: label });
  if (dial) {
    const [min, max, step] = [Number(dial.min), Number(dial.max), Number(dial.step)];
    return Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => {
      const at = Number((min + index * step).toFixed(6));
      return { value: list ? list[at]! : at, put: () => act(() => play.set(label, at)) };
    });
  }
  return within(play.bench).queryByRole('group', { name: label })
    ? Object.entries(game.options ?? {}).map(([value, name]) => ({ value, put: () => play.choose(name) }))
    : [];
}

/**
 * Plays a level as a visitor does: checks it untouched, then sets its controls to the first place where the
 * judge says `won`, and checks again. `hidden` are the settings that the level doesn't show, and `lists` the
 * values of a dial that clicks through given ones.
 */
export async function playToWin(
  level: string,
  game: GameTexts,
  judge: Judge,
  { hidden = {}, lists = {} }: { hidden?: Settings; lists?: Record<string, readonly number[]> } = {},
): Promise<{ untouched: Answer; set: Answer }> {
  const play = await openLevel(level, game);
  const untouched = await checkIt(play);

  const ways = Object.keys(game.controls)
    .map((id) => placesOf(play, game, id, lists[id]).map((place) => ({ id, ...place })))
    .filter((places) => places.length > 0)
    .reduce<(Place & { id: string })[][]>((all, places) => all.flatMap((way) => places.map((place) => [...way, place])), [[]]);
  const way = ways.find((places) => judge(level, { ...hidden, ...Object.fromEntries(places.map(({ id, value }) => [id, value])) }) === 'won');
  if (!way) throw new Error(`No setting of the controls on the page wins the level ${level}.`);

  for (const { put } of way) await put();
  return { untouched, set: await checkIt(play) };
}
