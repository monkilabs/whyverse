/**
 * What the tests of a chapter share. `checkChapter` checks what every chapter promises about its
 * facts and texts: `expect(checkChapter(STORY, { en, cs })).toEqual([])` lists what is wrong.
 * `openLevel` plays its minigame by the IDs of levels, controls and hints.
 */
import { auditFacts } from '@learning';
import { act, within } from '@testing-library/react';
import { factsOf } from '../define';
import type { Locale } from '../routing';
import shared from '../../content/en.json';
import type { Stop, Story, Style } from '../types';
import { playLevel } from './index';

export interface Texts {
  readonly [key: string]: string | Texts;
}

/** A fixed day, so that a test doesn't start to fail by itself when a fact gets old. */
const TODAY = '2026-12-31';

/** The parts of a text by style, as `types.ts` tells. A style that isn't here has one text. */
const PARTS: Partial<Record<Style, readonly string[]>> = {
  number: ['number', 'text'],
  question: ['back', 'front'],
  pin: ['back', 'front'],
  warn: ['text', 'title'],
  why: ['text', 'title'],
};
/** An explanation is short, or nobody reads it. This many words are half a minute. */
const WHY_WORDS = 85;
const TOY_TEXTS: Record<NonNullable<Stop['toy']>['kind'], readonly string[]> = {
  press: ['label', 'done'],
  dial: ['label', 'low', 'middle', 'high'],
};

const WIDE_TEXTS = ['label', 'says', 'near', 'far'];

type Entry = string | Texts | undefined;

const at = (texts: Entry, ...path: string[]) =>
  path.reduce<Entry>((inside, key) => (typeof inside === 'object' ? inside[key] : undefined), texts);

const keysOf = (texts: Entry) => (typeof texts === 'object' ? Object.keys(texts).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : []);

/** Every text with its path, such as `facts.atoms-hair.front`. */
const leavesOf = (texts: Texts, path = ''): [string, string][] =>
  Object.entries(texts).flatMap(([key, value]) => (typeof value === 'string' ? [[path + key, value]] : leavesOf(value, `${path}${key}.`)));

function fits(text: Entry, style: Style): boolean {
  if (style === 'steps') return keysOf(text).length > 0 && keysOf(text).every((key, index) => key === String(index + 1));
  const parts = PARTS[style];
  return parts ? keysOf(text).join() === parts.join() : typeof text === 'string';
}

/** What is wrong with the facts and texts of a chapter, or an empty list. */
export function checkChapter(story: Story, catalogs: Record<Locale, Texts>): string[] {
  const languages = Object.entries(catalogs);
  const leaves = languages.map(([language, texts]) => ({ language, texts: new Map(leavesOf(texts)) }));
  const allKeys = new Set(leaves.flatMap(({ texts }) => [...texts.keys()]));
  const shapes: [string, Style][] = [
    ...story.stops.flatMap((stop) => stop.pieces.map((piece): [string, Style] => [piece.fact.id, piece.style])),
    // A detail has the parts of a warning: a title and a text.
    ...story.stops.flatMap(({ more = [] }) => more.map(({ fact }): [string, Style] => [fact.id, 'warn'])),
    [story.gameFact.id, 'plain'],
  ];
  /** The audit wants one text for each fact, so the parts of a text are joined. */
  const wholeFacts = (texts: Texts) =>
    Object.fromEntries(factsOf(story).map(({ id }) => {
      const text = at(texts, 'facts', id);
      return [id, typeof text === 'object' ? leavesOf(text).map(([, part]) => part).join(' ') : text];
    }));

  const whys = story.stops.map(({ id, pieces }) => ({ id, facts: pieces.filter(({ style }) => style === 'why').map(({ fact }) => fact.id) }));

  const order = story.stops.map(({ id }) => id).join();

  return [
    // The home page names the stops in the order of the texts.
    ...languages.filter(([, texts]) => Object.keys(texts.stops ?? {}).join() !== order).map(([language]) => `${language}: the stops are in another order than in the story`),
    // The root of a subject is in the open, once at each stop.
    ...whys.filter(({ facts }) => facts.length !== 1).map(({ id, facts }) => `stop ${id} has ${facts.length} explanations`),
    ...languages.flatMap(([language, texts]) => whys.flatMap(({ facts }) => facts)
      .map((id) => ({ id, words: String(at(texts, 'facts', id, 'text')).split(/\s+/).length }))
      .filter(({ words }) => words > WHY_WORDS)
      .map(({ id, words }) => `${language}: the explanation ${id} has ${words} words, more than ${WHY_WORDS}`)),

    ...auditFacts(factsOf(story), {
      today: TODAY,
      catalogs: Object.fromEntries(languages.map(([language, texts]) => [language, wholeFacts(texts)])),
    }).map(({ id, problem }) => `fact ${id}: ${problem}`),

    ...leaves.flatMap(({ language, texts }) => [
      ...[...allKeys].filter((key) => !texts.has(key)).map((key) => `${language}: no text ${key}`),
      ...[...texts].filter(([, text]) => !text.trim()).map(([key]) => `${language}: empty text ${key}`),
    ]),

    ...languages.flatMap(([language, texts]) => [
      ...story.stops.flatMap(({ id, toy, pieces }) =>
        [['name'], ['tagline'], ...(toy ? TOY_TEXTS[toy.kind].map((key) => ['toy', key]) : []),
          ...(pieces.some(({ wide }) => wide) ? WIDE_TEXTS.map((key) => ['wide', key]) : [])]
          .filter((path) => typeof at(texts, 'stops', id, ...path) !== 'string')
          .map((path) => `${language}: stop ${id} has no ${path.join('.')}`)),
      ...shapes
        .filter(([id, style]) => !fits(at(texts, 'facts', id), style))
        .map(([id, style]) => `${language}: fact ${id} has the wrong shape for ${style}`),
    ]),
  ];
}

/** What playing needs of a chapter's `en.game`. */
interface GameTexts {
  readonly check?: string;
  readonly controls: Readonly<Record<string, string>>;
  readonly levels: Readonly<Record<string, { readonly title: string }>>;
  readonly hints: Readonly<Record<string, string>>;
}

/** Opens a level of the chapter that is on the page in English, and starts it. */
export async function openLevel(game: GameTexts, level: string) {
  const { start, won, check } = shared.game;
  const play = await playLevel(game.levels[level].title, { start, won, check: game.check ?? check });
  const inside = within(play.bench);
  const dial = (control: string) => play.dial(game.controls[control]);
  const set = (control: string, value: number) => act(() => play.set(game.controls[control], value));

  /** Checks, and tells what the visitor reads then: `won`, or the ID of a hint. */
  async function verdict(): Promise<string> {
    await play.check();
    if (play.won()) return 'won';
    const read = inside.getAllByRole('status').map((status) => status.textContent).join('\n');
    const hint = Object.keys(game.hints).find((id) => read.includes(game.hints[id]));
    if (!hint) throw new Error(`The visitor reads neither a win nor a hint, but: ${read}`);
    return hint;
  }

  return {
    dial,
    /** A dial with given values counts them from 0 at the left end. */
    set,
    verdict,
    /** The IDs of the dials that the level shows. */
    dials: () => Object.keys(game.controls).filter((id) => inside.queryByRole('slider', { name: game.controls[id] })),
    picture: () => inside.getByRole('img'),
    /** The words and numbers in the picture. */
    words: () => [...inside.getByRole('img').querySelectorAll('text')].map((text) => text.textContent ?? ''),
    /** Moves a dial from its left end to the right, with a check at each step. True as soon as one wins. */
    async winsWith(control: string): Promise<boolean> {
      const [min, max, step] = [dial(control).min, dial(control).max, dial(control).step].map(Number);
      for (let value = min; value <= max + step / 2; value += step) {
        set(control, Number(value.toFixed(6)));
        if ((await verdict()) === 'won') return true;
      }
      return false;
    },
  };
}
