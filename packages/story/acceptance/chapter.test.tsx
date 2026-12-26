// Acceptance tests for story.chapter. They prove what SPEC.md promises, through the
// unit's public interface (the names SPEC.md lists, and ../src/types), and they outlive
// the code: write them from the spec, without reading src/. Each title starts with the ID
// of the requirement it proves.
import '@testing-library/jest-dom';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TextDecoder, TextEncoder } from 'node:util';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as fc from 'fast-check';
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { installBrowser, messagesOf, renderInFrame, renderPage, withTexts } from '../src/testing';
import { checkChapter } from '../src/testing/chapter';
import { createProgress } from '@learning';
import { Chapter, chapter, Home } from '../src';
import { cardOf } from '../src/card';
import { checkedOn, factsOf, isNew } from '../src/define';
import { OtherSite } from '../src/OtherSite';
import { SiteFrame } from '../src/SiteFrame';
import enShared from '../src/texts/en.json';
import csShared from '../src/texts/cs.json';
import type { GameProps, Piece, Stop, Story, Style } from '../src/types';
import { pictureAt, stopAt, WIDE } from '../src/useCurrentStop';
import { settleAt } from '../src/useSettle';

// A garden instead of a real chapter, so that no editor's change breaks these tests.

const leaves = { title: 'The book of leaves', url: 'https://books.example/leaves' };
const water = { title: 'The book of water', url: 'https://books.example/water' };
const bees = { title: 'The book of bees', url: 'https://books.example/bees' };
const december = checkedOn('2026-12-01');
const november = checkedOn('2026-11-20');

const look = {} satisfies Partial<Stop>;
const story: Story = {
  id: 'garden',
  gameFact: november.fact('real-garden', bees),
  stops: [
    {
      ...look, id: 'gate', toy: { kind: 'press', lasts: 3 },
      pieces: [
        december.piece('gate-old', leaves, 'plain', 'left'),
        december.piece('gate-loud', leaves, 'shout', 'right'),
        december.piece('gate-who', leaves, 'question', 'left'),
        november.piece('gate-hinge', water, 'pin', 'right', { spot: [0.2, -0.3] }),
        december.piece('gate-how', leaves, 'steps', 'right'),
        december.piece('gate-why', leaves, 'why', 'right'),
      ],
    },
    {
      ...look, id: 'pond', toy: { kind: 'dial', start: 0.5 },
      pieces: [
        november.piece('pond-deep', water, 'number', 'left'),
        november.piece('pond-note', water, 'note', 'right'),
        november.piece('pond-frog', water, 'aside', 'left'),
        november.piece('pond-round', water, 'arc', 'right'),
        november.piece('pond-ice', water, 'warn', 'right'),
      ],
    },
    { ...look, id: 'hill', toy: { kind: 'dial', start: 0 }, pieces: [december.piece('hill-top', leaves, 'question', 'left')] },
    { ...look, id: 'shed', toy: { kind: 'press', lasts: 0, again: true }, pieces: [december.piece('shed-full', leaves, 'plain', 'left')] },
  ],
};

const en = {
  title: 'The garden',
  intro: 'Come in and walk around.',
  stops: {
    gate: { name: 'Old gate', tagline: 'It squeaks', toy: { label: 'Push the gate', done: 'It swings open.' } },
    pond: { name: 'Frog pond', tagline: 'Mind your feet', toy: { label: 'Fill the pond', low: 'dry', middle: 'half full', high: 'full to the brim' } },
    hill: { name: 'Windy hill', tagline: 'Hold on to your hat', toy: { label: 'Turn up the wind', low: 'calm', middle: 'breezy', high: 'stormy' } },
    shed: { name: 'Tool shed', tagline: 'Everything is in here', toy: { label: 'Knock on the door', done: 'Something falls over.' } },
  },
  facts: {
    'gate-old': 'The gate is a <big>hundred</big> years old.',
    'gate-loud': 'Listen to that!',
    'gate-who': { front: 'Who built it?', back: 'A <glow>blacksmith</glow> from the village.' },
    'gate-hinge': { front: 'Hinge', back: 'It has never seen oil.' },
    'gate-how': { 1: 'Lift the latch.', 2: 'Push.', 3: 'Close it behind you.' },
    'gate-why': { title: 'Why does it squeak?', text: 'Iron rubs on iron, because <glow>the oil is gone</glow>.' },
    'pond-deep': { number: '40 cm', text: 'deep at its deepest.' },
    'pond-note': 'Ducks come by in spring.',
    'pond-frog': 'Croak, says the frog.',
    'pond-round': 'Round and round it goes.',
    'pond-ice': { title: 'Careful!', text: 'The ice is thin.' },
    'hill-top': { front: 'What is up there?', back: 'A bench with a view.' },
    'shed-full': 'It holds nine rakes.',
    'real-garden': 'Bees visit every flower twice.',
  },
  game: { title: 'Water the flowers', intro: 'Three flowers, one can.' },
};

const cs: typeof en = {
  title: 'Zahrada',
  intro: 'Pojď dál a projdi se.',
  stops: {
    gate: { name: 'Stará branka', tagline: 'Vrže', toy: { label: 'Strč do branky', done: 'Otevřela se.' } },
    pond: { name: 'Žabí jezírko', tagline: 'Koukej pod nohy', toy: { label: 'Napusť jezírko', low: 'sucho', middle: 'napůl', high: 'po okraj' } },
    hill: { name: 'Větrný kopec', tagline: 'Drž si klobouk', toy: { label: 'Zesil vítr', low: 'bezvětří', middle: 'vánek', high: 'bouřka' } },
    shed: { name: 'Kůlna', tagline: 'Je v ní všechno', toy: { label: 'Zaklepej', done: 'Něco spadlo.' } },
  },
  facts: {
    'gate-old': 'Brance je <big>sto</big> let.',
    'gate-loud': 'Slyšíš to?',
    'gate-who': { front: 'Kdo ji postavil?', back: '<glow>Kovář</glow> z vesnice.' },
    'gate-hinge': { front: 'Pant', back: 'Olej nikdy neviděl.' },
    'gate-how': { 1: 'Zvedni kličku.', 2: 'Zatlač.', 3: 'Zavři za sebou.' },
    'gate-why': { title: 'Proč vrže?', text: 'Železo se tře o železo, protože <glow>olej je pryč</glow>.' },
    'pond-deep': { number: '40 cm', text: 'v nejhlubším místě.' },
    'pond-note': 'Na jaře sem létají kachny.',
    'pond-frog': 'Kvák, říká žába.',
    'pond-round': 'Pořád dokola.',
    'pond-ice': { title: 'Pozor!', text: 'Led je tenký.' },
    'hill-top': { front: 'Co je nahoře?', back: 'Lavička s výhledem.' },
    'shed-full': 'Je v ní devět hrábí.',
    'real-garden': 'Včely navštíví každou květinu dvakrát.',
  },
  game: { title: 'Zalij květiny', intro: 'Tři květiny, jedna konev.' },
};

const TEXTS = { en, cs };
const LABELS = { en: enShared.chapter, cs: csShared.chapter };
const LOCALES = ['en', 'cs'] as const;
const IDS = ['gate', 'pond', 'hill', 'shed'] as const;

const load = () => new Promise<never>(() => undefined);
const Game = ({ moving }: GameProps) => (
  <div>
    <p>{moving ? 'The can is moving' : 'The can is still'}</p>
    <button>Pour</button>
  </div>
);
const Garden = chapter('test-site', story, load, Game);
const NEXT = { href: '/orchard', title: 'The orchard', question: 'Which tree is the oldest?' };

/** Puts the stops on a page of their real height, which jsdom has not, and lets a test scroll it. */
function layOut(tops: Record<string, number> = { gate: 1000, pond: 3000, hill: 5000, shed: 7000, game: 9000 }) {
  let scrolled = 0;
  const topOf = (element: Element) => tops[element.closest('section[id]')?.id ?? ''] ?? 0;
  const scrollTo = (y: number) => {
    scrolled = y;
    Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
    fireEvent.scroll(window);
  };
  jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const top = topOf(this) - scrolled;
    return { x: 0, y: top, top, left: 0, width: 800, height: 1900, right: 800, bottom: top + 1900, toJSON: () => ({}) };
  });
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 12_000 });
  Element.prototype.scrollIntoView = function (this: Element) {
    scrollTo(topOf(this));
  };
  window.scrollTo = ((to: ScrollToOptions | number, y?: number) => scrollTo(y ?? (to as ScrollToOptions).top ?? 0)) as typeof window.scrollTo;
  return {
    tops,
    scrollTo,
    visit: (id: string) => scrollTo((tops[id] ?? 0) + 500),
    /** The page that fills the window: a stop, the minigame, or the introduction above them all. */
    openPage: () => Object.keys(tops).filter((id) => (tops[id] ?? 0) <= scrolled).at(-1) ?? 'introduction',
  };
}

function openGarden(locale: 'en' | 'cs' = 'en', { reducedMotion = false } = {}) {
  installBrowser({ reducedMotion });
  const page = layOut();
  renderPage(<Garden next={NEXT} />, locale, messagesOf(locale, {}, TEXTS[locale]));
  return { ...page, user: userEvent.setup() };
}

/** A chapter with one stop and one piece in it, for what a piece says about itself. */
function openPiece(piece: Piece, locale: 'en' | 'cs' = 'en') {
  installBrowser();
  layOut();
  const small: Story = { ...story, stops: [{ ...look, id: 'gate', pieces: [piece] }] };
  return renderPage(<Chapter site="test-site" story={small} load={load} Game={Game} />, locale, messagesOf(locale, {}, TEXTS[locale]));
}

const region = (name: string) => screen.getByRole('region', { name });
const list = (locale: 'en' | 'cs' = 'en') => screen.getByRole('navigation', { name: LABELS[locale].stops });
/** The names of the entries that are marked as current. */
const marked = (locale: 'en' | 'cs' = 'en') =>
  within(list(locale)).getAllByRole('link').filter((link) => (link.getAttribute('aria-current') ?? 'false') !== 'false').map((link) => link.textContent);
const expectAt = (id: (typeof IDS)[number]) => waitFor(() => expect(marked()).toEqual([en.stops[id].name]));
/** Time for a key or a scroll to do something that it should not. */
const settle = () => act(() => new Promise<void>((done) => setTimeout(done, 60)));

const plain = (text: string) => text.replace(/<[^>]+>/g, '');
const strings = (texts: unknown): string[] => (typeof texts === 'string' ? [plain(texts)] : Object.values(texts as object).flatMap(strings));
/** Every word of a chapter, but for the labels of its toys, which work only with scripts. */
const wordsOf = ({ stops, ...rest }: typeof en) =>
  [...strings(rest), ...Object.values(stops).flatMap(({ name, tagline }) => [name, tagline])];

/** The page as it comes from the server, before any script runs. */
async function serverPage(element = <Garden next={NEXT} />, locale: 'en' | 'cs' = 'en') {
  Object.assign(globalThis, { TextEncoder, TextDecoder }); // react-dom/server wants them, and jsdom has none
  const { renderToString } = await import('react-dom/server');
  return renderToString(withTexts(element, locale, messagesOf(locale, {}, TEXTS[locale])));
}

/** Moves a slider to a place between its ends, from 0 to 1. */
const slide = (slider: HTMLElement, to: number) => {
  const { min, max } = slider as HTMLInputElement;
  fireEvent.change(slider, { target: { value: String(Number(min) + to * (Number(max) - Number(min))) } });
};

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('story.chapter: the journey', () => {
  test.each(LOCALES)('CHAP-1 shows title, introduction, stops in order and the minigame, each with a heading (%s)', (locale) => {
    openGarden(locale);
    const { title, intro, stops, game } = TEXTS[locale];
    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      title, stops.gate.name, TEXTS[locale].facts['gate-why'].title, stops.pond.name, stops.hill.name, stops.shed.name, game.title,
    ]);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(title);
    expect(screen.getByText(intro)).toBeVisible();
    expect(within(region(game.title)).getByRole('button', { name: 'Pour' })).toBeVisible();
  });

  test('CHAP-1 tells each fact at its own stop, whatever its style', () => {
    openGarden();
    for (const { id, pieces } of story.stops) {
      const stop = region(en.stops[id as (typeof IDS)[number]].name);
      for (const { fact } of pieces) {
        for (const text of strings(en.facts[fact.id as keyof typeof en.facts])) expect(stop).toHaveTextContent(text);
      }
    }
    expect(factsOf(story).map(({ id }) => id).sort()).toEqual(Object.keys(en.facts).sort());
  });

  test.each(LOCALES)('CHAP-1 has all its words in the page before any script runs (%s)', async (locale) => {
    const page = document.createElement('div');
    page.innerHTML = await serverPage(undefined, locale);
    for (const words of wordsOf(TEXTS[locale])) expect(page).toHaveTextContent(words);
    expect(page).not.toHaveTextContent(/<\/?(big|glow)>/);
  });

  test('CHAP-2 lists the stops in order, and each entry leads to its stop', () => {
    openGarden();
    const entries = within(list()).getAllByRole('link');
    expect(entries.map((entry) => entry.textContent)).toEqual(IDS.map((id) => en.stops[id].name));
    for (const entry of entries) {
      const target = document.getElementById(entry.getAttribute('href')?.replace('#', '') ?? '');
      expect(target).toBe(region(entry.textContent ?? ''));
    }
  });

  test('CHAP-2 marks the entry of the current stop, and only that one', async () => {
    const { visit } = openGarden();
    for (const id of IDS) {
      visit(id);
      await expectAt(id);
    }
  });

  test.each([
    ['above the first stop', 400, 900, 'first'],
    ['the first stop starts on the line', 300, 900, 'first'],
    ['just before the last stop', -600, 301, 'first'],
    ['the last stop starts on the line', -600, 300, 'last'],
    ['just into the last stop', -600, 299, 'last'],
    ['far below the last stop', -9000, -5000, 'last'],
  ])('CHAP-3 the current stop is the last one that starts on or above the line: %s', (_where, first, last, expected) => {
    expect(stopAt([{ id: 'first', top: first }, { id: 'last', top: last }], 300)).toBe(expected);
  });

  test('CHAP-3 the current stop depends only on where the stops are, and not on how the visitor got there', async () => {
    const journeys = fc.record({
      // The first stop's place on the page, then how long each stop is.
      heights: fc.array(fc.integer({ min: 1, max: 3000 }), { minLength: 1, maxLength: 12 }),
      // Down and up again, in steps of any size.
      scrolls: fc.array(fc.integer({ min: 0, max: 30_000 }), { minLength: 2, maxLength: 12 }),
      line: fc.integer({ min: 0, max: 900 }),
    });
    await fc.assert(
      fc.property(journeys, ({ heights, scrolls, line }) => {
        const starts = heights.map((_, index) => heights.slice(0, index + 1).reduce((sum, height) => sum + height, 0));
        const at = (scrolled: number) => stopAt(starts.map((start, index) => ({ id: String(index), top: start - scrolled })), line);
        const seen = scrolls.map(at);
        scrolls.forEach((scrolled, step) => {
          const begun = starts.filter((start) => start - scrolled <= line).length;
          expect(seen[step]).toBe(String(Math.max(0, begun - 1)));
        });
        // The way back, over the same places.
        expect([...scrolls].reverse().map(at)).toEqual([...seen].reverse());
      }),
    );
  });

  test('CHAP-3 the picture and the words stay together, down the page and up again', async () => {
    const { scrollTo, visit } = openGarden();
    scrollTo(0); // the introduction, above the first stop
    await expectAt('gate');
    for (const id of ['gate', 'pond', 'hill', 'pond', 'gate', 'shed', 'pond'] as const) {
      visit(id);
      await expectAt(id);
      const picture = LABELS.en.scene.replace('{thing}', en.stops[id].name);
      expect(screen.getByRole('img', { name: picture })).toBeInTheDocument();
      const { toy } = en.stops[id];
      expect(screen.queryByRole('button', { name: toy.label }) ?? screen.queryByRole('slider', { name: toy.label })).toBeInTheDocument();
    }
    visit('game');
    await expectAt('shed');
  });

  test('CHAP-3 the current stop changes when the stops move under the visitor', async () => {
    const { visit, tops } = openGarden();
    visit('pond');
    await expectAt('pond');
    Object.assign(tops, { gate: 1000, pond: 8000, hill: 12_000, shed: 16_000, game: 20_000 }); // a narrow window: long texts
    fireEvent(window, new Event('resize'));
    await expectAt('gate');
  });

  describe('CHAP-22 on a phone', () => {
    // The header takes 100, the picture the next 300, and the window is 700 high.
    const room = { top: 100, bottom: 400, height: 700 };
    const sectionsAt = (starts: number[], scrolled: number) => starts.map((start, index) => ({ id: String(index), top: start - scrolled, words: start - scrolled + 300 }));

    test('every stop that leaves room for a picture has its own, wherever the visitor is and however they got there', async () => {
      // A stop is at least as long as its picture and the words that hide it.
      const journeys = fc.record({ words: fc.array(fc.integer({ min: 600, max: 3000 }), { minLength: 1, maxLength: 12 }), scrolled: fc.integer({ min: 0, max: 30_000 }) });
      await fc.assert(
        fc.property(journeys, ({ words, scrolled }) => {
          const starts = words.map((_, index) => 100 + words.slice(0, index).reduce((sum, height) => sum + 300 + height, 0));
          const sections = sectionsAt(starts, scrolled);
          const shown = pictureAt(sections, room);
          for (const section of sections) if (section.words > room.top && section.top < room.height) expect(shown?.id).toBe(section.id);
        }),
        { numRuns: 2000 },
      );
    });

    test('the next picture is there before its stop comes in, but not before the words have hidden the last one', () => {
      const at = (scrolled: number, starts = [100, 1300]) => pictureAt(sectionsAt(starts, scrolled), room)?.id;
      expect([0, 299, 490].map((scrolled) => at(scrolled))).toEqual(['0', '0', '0']);
      expect([500, 800, 1200, 3000].map((scrolled) => at(scrolled))).toEqual(['1', '1', '1', '1']);
      // Too few words to hide it: it waits until they have.
      expect([250, 300, 310].map((scrolled) => at(scrolled, [100, 800]))).toEqual(['0', '0', '1']);
      expect(pictureAt([], room)).toBeUndefined();
    });

    test('the picture comes in where its stop does, with what can be done with it, while the list still names the stop being read', async () => {
      const width = window.innerWidth;
      window.innerWidth = 390;
      try {
        const { scrollTo } = openGarden();
        const way = () => (document.querySelector('.voyage') as HTMLElement).style.getPropertyValue('--from');
        const picture = (id: (typeof IDS)[number]) => screen.queryByRole('img', { name: LABELS.en.scene.replace('{thing}', en.stops[id].name) });
        // The window is 768 high. The pond begins at 3000, so it is just below the window here.
        scrollTo(3000 - 800);
        await waitFor(() => expect(picture('pond')).toBeInTheDocument());
        expect(way()).toMatch(/^\d+px$/);
        expect(marked()).toEqual([en.stops.gate.name]);
        expect(screen.getByRole('slider', { name: en.stops.pond.toy.label })).toBeInTheDocument();
        scrollTo(2000);
        await waitFor(() => expect(picture('gate')).toBeInTheDocument());

        // Whoever reaches a hidden button with the keyboard gets to see it.
        const went = jest.spyOn(Element.prototype, 'scrollIntoView');
        act(() => screen.getByRole('button', { name: en.stops.gate.toy.label }).focus());
        expect(went.mock.contexts).toEqual([region(en.stops.gate.name)]);
      } finally {
        window.innerWidth = width;
      }
    });
  });

  const PAGES = ['introduction', ...IDS, 'game'];

  test('CHAP-4 the arrow keys turn the pages from the introduction to the minigame and back, and stop at both ends', async () => {
    const { user, openPage } = openGarden();
    const turn = async (key: 'Left' | 'Right', times: number) => {
      const seen = [openPage()];
      for (let time = 0; time < times; time += 1) {
        await user.keyboard(`{Arrow${key}}`);
        await settle();
        seen.push(openPage());
      }
      return seen;
    };
    expect(await turn('Left', 1)).toEqual(['introduction', 'introduction']);
    expect(await turn('Right', PAGES.length)).toEqual([...PAGES, 'game']);
    expect(await turn('Left', PAGES.length)).toEqual([...PAGES].reverse().concat('introduction'));
  });

  test('CHAP-4 the pages turn from where the visitor has scrolled to, and the list follows', async () => {
    const { visit, user, openPage } = openGarden();
    for (const [from, key, to] of [
      ['pond', 'Right', 'hill'], ['pond', 'Left', 'gate'], ['shed', 'Right', 'game'], ['game', 'Left', 'shed'], ['gate', 'Left', 'introduction'],
    ] as const) {
      visit(from);
      await settle();
      await user.keyboard(`{Arrow${key}}`);
      await settle();
      expect([from, key, openPage()]).toEqual([from, key, to]);
      await expectAt(to === 'game' ? 'shed' : to === 'introduction' ? 'gate' : to);
    }
  });

  test('CHAP-4 the arrow keys do nothing while the visitor uses a slider', async () => {
    const { visit, user, openPage } = openGarden();
    visit('pond');
    await expectAt('pond');
    const slider = screen.getByRole('slider', { name: en.stops.pond.toy.label });
    act(() => slider.focus());
    await user.keyboard('{ArrowRight}{ArrowLeft}{ArrowLeft}');
    await settle();
    expect(openPage()).toBe('pond');
    act(() => slider.blur());
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(openPage()).toBe('hill'));
  });

  test('CHAP-4 the arrow keys do nothing while the visitor plays the minigame', async () => {
    const { visit, user, openPage } = openGarden();
    visit('game');
    await user.click(screen.getByRole('button', { name: 'Pour' }));
    await user.keyboard('{ArrowLeft}');
    await settle();
    expect(openPage()).toBe('game');
    act(() => screen.getByRole('button', { name: 'Pour' }).blur());
    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(openPage()).toBe('shed'));
  });
});

describe('story.chapter: the facts', () => {
  const covered = [['question', 'gate-who'], ['pin', 'gate-hinge']] as const;

  test.each(covered)('CHAP-5 a %s shows its front, and its back once it is opened with a mouse', async (_style, id) => {
    const { user } = openGarden();
    const { front, back } = en.facts[id];
    const behind = () => screen.getByText((_, element) => element?.tagName === 'P' && element.textContent === plain(back));
    expect(screen.getByText(front)).toBeVisible();
    expect(behind()).not.toBeVisible();
    await user.click(screen.getByText(front));
    expect(behind()).toBeVisible();
  });

  test.each(covered)('CHAP-5 a %s opens with a finger and with the keyboard', async (_style, id) => {
    const { user } = openGarden();
    const { front, back } = en.facts[id];
    const behind = () => screen.getByText((_, element) => element?.tagName === 'P' && element.textContent === plain(back));
    await user.pointer({ keys: '[TouchA]', target: screen.getByText(front) });
    expect(behind()).toBeVisible();

    // Tab reaches it, and it is one of the two elements that a browser itself opens with
    // Enter and Space. user-event knows that of a button only, so it can't press the key here.
    const opener = screen.getByText(front).closest('summary, button');
    for (let tabs = 0; document.activeElement !== opener && tabs < 40; tabs += 1) await user.tab();
    expect(opener).toHaveFocus();
  });

  test('CHAP-6 each stop names the source of every fact in it with its date, each source once', async () => {
    const { user } = openGarden();
    const expected = {
      gate: [[leaves, 'December 1, 2026'], [water, 'November 20, 2026']],
      pond: [[water, 'November 20, 2026']],
      hill: [[leaves, 'December 1, 2026']],
      shed: [[leaves, 'December 1, 2026']],
    } as const;
    for (const id of IDS) {
      const stop = region(en.stops[id].name);
      await user.click(within(stop).getByText(LABELS.en.sources));
      const outside = within(stop).getAllByRole<HTMLAnchorElement>('link').filter((link) => link.href.startsWith('https://'));
      expect(outside.map((link) => [link.textContent, link.href])).toEqual(expected[id].map(([{ title, url }]) => [title, url]));
      outside.forEach((link) => expect(link).toBeVisible());
      const inOrder = expected[id].map(([{ title }, date]) => `${title}.*${LABELS.en.checked}.*${date}`).join('.*');
      expect(stop.textContent).toMatch(new RegExp(inOrder, 's'));
    }
  });

  test.each([['en', 'November 20, 2026'], ['cs', '20. listopadu 2026']] as const)(
    'CHAP-6 the fact beside the minigame has its source next to it (%s)',
    (locale, date) => {
      openGarden(locale);
      const game = within(region(TEXTS[locale].game.title));
      expect(game.getByText(TEXTS[locale].facts['real-garden'])).toBeVisible();
      expect(game.getByRole('link', { name: bees.title })).toHaveAttribute('href', bees.url);
      expect(game.getByText(date)).toBeVisible();
    },
  );

  const styles: [Style, keyof typeof en.facts][] = [
    ['plain', 'gate-old'], ['shout', 'gate-loud'], ['note', 'pond-note'], ['aside', 'pond-frog'], ['arc', 'pond-round'],
    ['number', 'pond-deep'], ['question', 'gate-who'], ['pin', 'gate-hinge'], ['warn', 'pond-ice'], ['steps', 'gate-how'],
    ['why', 'gate-why'],
  ];
  /** Whether the visitor can read this once they have opened what there is to open, but for the sources. */
  const canRead = async (text: string) => {
    for (const id of ['gate-who', 'gate-hinge'] as const) {
      for (const front of screen.queryAllByText(en.facts[id].front)) await userEvent.click(front);
    }
    return within(region(en.stops.gate.name)).queryAllByText(text).some((element) => {
      try { expect(element).toBeVisible(); return true; } catch { return false; }
    });
  };

  test.each(styles)('CHAP-7 an open fact says that scientists argue, a settled one does not: %s', async (style, id) => {
    const { unmount } = openPiece(december.piece(id, leaves, style, 'left', { open: true }));
    expect(await canRead(LABELS.en.open)).toBe(true);
    unmount();
    openPiece(december.piece(id, leaves, style, 'left'));
    expect(screen.queryByText(LABELS.en.open)).not.toBeInTheDocument();
  });

  test('CHAP-7 an open fact beside the minigame says so too, in the language of the page', () => {
    installBrowser();
    const open: Story = { ...story, gameFact: november.fact('real-garden', bees, { open: true }) };
    renderPage(<Chapter site="test-site" story={open} load={load} Game={Game} />, 'cs', messagesOf('cs', {}, cs));
    expect(within(region(cs.game.title)).getByText(LABELS.cs.open)).toBeVisible();
  });

  const TODAY = '2026-12-22';
  test.each([
    ['today', TODAY, true],
    ['a month ago', '2026-11-22', true],
    ['two years ago, less a day', '2024-12-23', true],
    ['two years ago to the day', '2024-12-22', false],
    ['two years and a day ago', '2024-12-21', false],
    ['long ago', '1969-07-20', false],
    ['tomorrow', '2026-12-23', false],
    ['next year', '2027-12-22', false],
    ['no day at all', undefined, false],
  ])('CHAP-8 is found %s new?', (_case, found, expected) => {
    expect(isNew(found, TODAY)).toBe(expected);
  });

  test('CHAP-8 the mark comes on the day itself and is gone on the day two years later, on any day of the calendar', async () => {
    const day = (days: number) => new Date(days * 86_400_000).toISOString().slice(0, 10);
    const ages = fc.oneof(fc.integer({ min: -900, max: 2500 }), fc.integer({ min: -2, max: 2 }), fc.integer({ min: 728, max: 733 }));
    await fc.assert(
      fc.property(fc.integer({ min: 14_600, max: 25_000 }), ages, (days, age) => {
        const [found, today] = [day(days), day(days + age)];
        const twoYearsLater = `${Number(found.slice(0, 4)) + 2}${found.slice(4)}`;
        // Two years after 29 February there is no such day, and the spec doesn't say whether it is the day before or after.
        fc.pre(!(found.endsWith('02-29') && today === twoYearsLater.replace('29', '28')));
        expect(isNew(found, today)).toBe(found <= today && today < twoYearsLater);
      }),
      { numRuns: 1000 },
    );
  });

  test.each(styles)('CHAP-8 the page marks what is new, and not what is old or lies ahead: %s', async (style, id) => {
    jest.useFakeTimers({ now: new Date(`${TODAY}T12:00:00Z`), advanceTimers: true });
    for (const [found, expected] of [['2026-06-01', true], ['2023-06-01', false], ['2027-06-01', false]] as const) {
      const { unmount } = openPiece(december.piece(id, leaves, style, 'left', { found }));
      expect(await canRead(LABELS.en.new)).toBe(expected);
      unmount();
    }
  });

  test.each([
    ['the same day', TODAY, 1],
    ['on the last day of the two years', '2028-11-30', 1],
    ['two years later', '2028-12-01', 0],
  ])('CHAP-8 a page that was built when the fact was new and is opened %s has the right marks, and React finds nothing wrong', async (_case, opened, marks) => {
    const piece = december.piece('gate-old', leaves, 'plain', 'left', { found: '2026-12-01' });
    const element = <Chapter site="test-site" story={{ ...story, stops: [{ ...look, id: 'gate', pieces: [piece] }] }} load={load} Game={Game} />;
    installBrowser();
    jest.useFakeTimers({ now: new Date(`${TODAY}T12:00:00Z`), advanceTimers: true });
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = await serverPage(element);

    jest.setSystemTime(new Date(`${opened}T12:00:00Z`));
    const told = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const onRecoverableError = jest.fn();
    render(withTexts(element, 'en', messagesOf('en', {}, en)), { container, hydrate: true, onRecoverableError });
    expect(screen.getByText('hundred')).toBeVisible();
    expect(screen.queryAllByText(LABELS.en.new)).toHaveLength(marks);
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(told).not.toHaveBeenCalled();
  });
});

describe('story.chapter: the explanation of a stop', () => {
  test.each(LOCALES)('CHAP-26 stands in the open, under a heading of its own (%s)', (locale) => {
    openGarden(locale);
    const { title, text } = TEXTS[locale].facts['gate-why'];
    const gate = within(region(TEXTS[locale].stops.gate.name));
    expect(gate.getByRole('heading', { level: 3, name: title })).toBeVisible();
    const explained = gate.getByText((_, element) => element?.tagName === 'P' && element.textContent === plain(text));
    expect(explained).toBeVisible();
    expect(explained.closest('details, dialog, button')).toBeNull();
  });

  /** A story whose one stop has these explanations, each with so many words. */
  const explained = (...words: number[]) => {
    const pieces = words.map((_, index) => december.piece(`gate-${index}`, leaves, 'why', 'left'));
    const facts = {
      'real-garden': 'Bees.',
      ...Object.fromEntries(words.map((count, index) => [`gate-${index}`, { title: 'Why?', text: Array.from({ length: count }, () => 'so').join(' ') }])),
    };
    const texts = { title: 'Garden', intro: 'Come in.', stops: { gate: { name: 'Gate', tagline: 'Old' } }, facts };
    return checkChapter({ ...story, stops: [{ ...look, id: 'gate', pieces }] }, { en: texts, cs: texts });
  };
  test('CHAP-26 each stop has exactly one', () => {
    expect(explained(20)).toEqual([]);
    expect(explained()).toEqual(['stop gate has 0 explanations']);
    expect(explained(20, 20)).toEqual(['stop gate has 2 explanations']);
  });
  test('CHAP-26 it has at most 85 words, in every language', () => {
    expect(explained(85)).toEqual([]);
    expect(explained(86)).toEqual(['en', 'cs'].map((language) => `${language}: the explanation gate-0 has 86 words, more than 85`));
  });
});

describe('story.chapter: more facts', () => {
  const more = [
    december.detail('gate-paint', leaves, { found: '2026-06-01' }),
    november.detail('gate-ghost', water, { open: true }),
    december.detail('gate-key', leaves),
  ];
  const texts = {
    en: { paint: ['Three coats', 'It was <glow>green</glow> before.'], ghost: ['A ghost?', 'Some say so.'], key: ['No key', 'Nobody needs one.'] },
    cs: { paint: ['Tři vrstvy', 'Dřív byla <glow>zelená</glow>.'], ghost: ['Duch?', 'Někdo to tvrdí.'], key: ['Bez klíče', 'Není potřeba.'] },
  };
  const rich: Story = { ...story, stops: [{ ...story.stops[0], more }, ...story.stops.slice(1)] };
  const catalog = (locale: 'en' | 'cs') => ({
    ...TEXTS[locale],
    facts: { ...TEXTS[locale].facts, ...Object.fromEntries(Object.entries(texts[locale]).map(([id, [title, text]]) => [`gate-${id}`, { title, text }])) },
  });
  /** jsdom has no popovers. The browser tests open and close the sheet for real. */
  function openRich(locale: 'en' | 'cs' = 'en') {
    installBrowser();
    const hide = jest.fn();
    HTMLElement.prototype.hidePopover = hide;
    const page = layOut();
    renderPage(<Chapter site="test-site" story={rich} load={load} Game={Game} />, locale, messagesOf(locale, {}, catalog(locale)));
    return { ...page, hide };
  }

  test.each([['en', '3 more facts'], ['cs', 'Ještě 3 fakta']] as const)('CHAP-21 a button says how many there are, and opens the sheet with them (%s)', (locale, label) => {
    openRich(locale);
    const { name } = TEXTS[locale].stops.gate;
    const button = within(region(name)).getByRole('button', { name: label });
    const sheet = document.getElementById(button.getAttribute('popovertarget') ?? '') as HTMLElement;
    expect(sheet).toHaveAttribute('popover', 'auto');
    expect(sheet).toHaveAccessibleName(name);
    const facts = within(sheet).getAllByRole('listitem').map((item) => [within(item).getByRole('heading').textContent, item.textContent]);
    const expected = Object.values(texts[locale]).map(([title, text]) => [title, plain(text ?? '')]);
    expect(facts.map(([title]) => title)).toEqual(expected.map(([title]) => title));
    facts.forEach(([, whole], index) => expect(whole).toContain(expected[index]?.[1]));
    const close = within(sheet).getByRole('button', { name: LABELS[locale].close });
    expect(close).toHaveAttribute('popovertarget', sheet.id);
    expect(close).toHaveAttribute('popovertargetaction', 'hide');
  });

  test('CHAP-21 the sheet marks what is new or open, and names each source once', () => {
    jest.useFakeTimers({ now: new Date('2026-12-22T12:00:00Z'), advanceTimers: true });
    openRich();
    const sheet = screen.getByRole('dialog', { name: en.stops.gate.name });
    const [paint, ghost, key] = within(sheet).getAllByRole('listitem');
    expect(paint).toHaveTextContent(LABELS.en.new);
    expect(ghost).toHaveTextContent(LABELS.en.open);
    for (const mark of [LABELS.en.new, LABELS.en.open]) expect(key).not.toHaveTextContent(mark);
    expect(within(sheet).getAllByRole('link', { hidden: true }).map(({ textContent }) => textContent)).toEqual([leaves.title, water.title]);
  });

  test('CHAP-21 all of it is in the page before any script runs, and in the audit', async () => {
    const page = document.createElement('div');
    const element = <Chapter site="test-site" story={rich} load={load} Game={Game} />;
    Object.assign(globalThis, { TextEncoder, TextDecoder });
    const { renderToString } = await import('react-dom/server');
    page.innerHTML = renderToString(withTexts(element, 'en', messagesOf('en', {}, catalog('en'))));
    for (const words of strings(texts.en)) expect(page).toHaveTextContent(words);
    expect(factsOf(rich).map(({ id }) => id)).toEqual(expect.arrayContaining(more.map(({ fact }) => fact.id)));
  });

  test('CHAP-21 it closes when the visitor goes on, and only when it is open', async () => {
    const { visit, hide } = openRich();
    visit('pond');
    await expectAt('pond');
    expect(hide).not.toHaveBeenCalled();
    visit('gate');
    await expectAt('gate');
    const sheet = screen.getByRole('dialog', { name: en.stops.gate.name });
    fireEvent(sheet, Object.assign(new Event('toggle'), { newState: 'open', oldState: 'closed' }));
    expect(sheet).toHaveFocus();
    visit('pond');
    await expectAt('pond');
    expect(hide).toHaveBeenCalledTimes(1);
  });

  test('CHAP-21 a stop without more facts has no button for them', () => {
    openRich();
    expect(within(region(en.stops.pond.name)).queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('story.chapter: things to do', () => {
  test.each(LOCALES)('CHAP-9 a button says what it does, and the page says and announces what happened (%s)', async (locale) => {
    const { user } = openGarden(locale);
    const { label, done } = TEXTS[locale].stops.gate.toy;
    const before = screen.getAllByRole('status');
    expect(screen.queryByText(done)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: label }));
    expect(screen.getByText(done)).toBeVisible();
    // Screen readers only notice a change in an element that was there before.
    expect(before.map((status) => status.textContent).join(' ')).toContain(done);
  });

  test('CHAP-9 the button is off as long as what it did lasts, and on again after that', async () => {
    jest.useFakeTimers({ advanceTimers: true });
    openGarden();
    const button = screen.getByRole('button', { name: en.stops.gate.toy.label });
    const press = () => fireEvent.click(button);
    const said = () => screen.getByText(en.stops.gate.toy.done);
    expect(button).not.toHaveAttribute('aria-disabled');
    button.focus();
    press();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveFocus();
    const first = said();
    act(() => { jest.advanceTimersByTime(2500); });
    press(); // does nothing: a new announcement would be a new element
    expect(said()).toBe(first);
    act(() => { jest.advanceTimersByTime(600); });
    expect(button).not.toHaveAttribute('aria-disabled');
    press();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(said()).not.toBe(first);
  });

  test('CHAP-9 without motion the button stays off until the visitor comes back to the stop', async () => {
    const { visit, user } = openGarden('en', { reducedMotion: true });
    const button = () => screen.getByRole('button', { name: en.stops.gate.toy.label });
    await user.click(button());
    expect(button()).toHaveAttribute('aria-disabled', 'true');
    visit('pond');
    await expectAt('pond');
    visit('gate');
    await expectAt('gate');
    expect(button()).not.toHaveAttribute('aria-disabled');
    expect(screen.queryByText(en.stops.gate.toy.done)).not.toBeInTheDocument();
  });

  test('CHAP-9 a button that does something new with each press is never off', async () => {
    const { visit, user } = openGarden();
    visit('shed');
    const button = await screen.findByRole('button', { name: en.stops.shed.toy.label });
    for (let press = 0; press < 3; press += 1) {
      await user.click(button);
      expect(button).not.toHaveAttribute('aria-disabled');
    }
  });

  test.each(LOCALES)('CHAP-10 a slider with a name says its value in words, one for each third (%s)', async (locale) => {
    const { visit } = openGarden(locale);
    visit('pond');
    const { label, low, middle, high } = TEXTS[locale].stops.pond.toy;
    const slider = await screen.findByRole('slider', { name: label });
    expect(slider).toHaveAttribute('aria-valuetext', middle); // where the story starts it
    for (const [word, places] of [[low, [0, 0.15, 0.32]], [middle, [0.35, 0.5, 0.65]], [high, [0.68, 0.85, 1]]] as const) {
      for (const place of places) {
        slide(slider, place);
        expect(slider).toHaveAttribute('aria-valuetext', word);
      }
    }
  });

  test('CHAP-11 one button stops and starts all motion', async () => {
    const { user } = openGarden();
    const { pause, play } = LABELS.en;
    for (let round = 0; round < 2; round += 1) {
      expect(screen.getByText('The can is moving')).toBeVisible();
      expect(screen.queryByRole('button', { name: play })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: pause }));
      expect(screen.getByText('The can is still')).toBeVisible();
      expect(screen.queryByRole('button', { name: pause })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: play }));
    }
  });

  test('CHAP-11 begins still when the system asks for less motion, and moves when the visitor asks', async () => {
    const { user } = openGarden('en', { reducedMotion: true });
    expect(screen.getByText('The can is still')).toBeVisible();
    await user.click(screen.getByRole('button', { name: LABELS.en.play }));
    expect(screen.getByText('The can is moving')).toBeVisible();
  });

  test.each(LOCALES)('CHAP-12 ends with the next chapter, all chapters, and that the pictures are drawn (%s)', (locale) => {
    openGarden(locale);
    const { allChapters, drawn, nextChapter } = LABELS[locale];
    expect(screen.getByText(nextChapter)).toBeVisible();
    const next = screen.getByRole('link', { name: new RegExp(NEXT.title) });
    const all = screen.getByRole('link', { name: allChapters });
    expect(next).toHaveAttribute('href', `/${locale}${NEXT.href}`);
    expect(all).toHaveAttribute('href', expect.stringMatching(new RegExp(`^/${locale}/?$`)));
    expect(screen.getByText(NEXT.question)).toBeVisible();
    for (const element of [next, all, screen.getByText(drawn)]) {
      expect(region(TEXTS[locale].game.title).compareDocumentPosition(element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    }
  });

  test('CHAP-12 the last chapter names no next one', () => {
    installBrowser();
    renderPage(<Garden />, 'en', messagesOf('en', {}, en));
    expect(screen.queryByText(LABELS.en.nextChapter)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: LABELS.en.allChapters })).toBeVisible();
    expect(screen.getByText(LABELS.en.drawn)).toBeVisible();
  });

  test.each(LOCALES)('CHAP-12 the last chapter leads to the site to go on to, and the home page to all of them (%s)', (locale) => {
    installBrowser();
    const other = { sea: { title: 'The sea', text: 'is wetter.' }, sky: { title: 'The sky', text: 'is higher.' } };
    const texts = messagesOf(locale, { home: { otherSite: 'Another walk', other } }, TEXTS[locale]);
    const ways = () => screen.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]);
    const { unmount } = renderPage(<OtherSite />, locale, texts);
    expect(ways()).toEqual([['The sea', `/sea/${locale}/`]]);
    expect(screen.getByText('is wetter.')).toBeVisible();
    unmount();
    renderPage(<OtherSite all />, locale, texts);
    expect(ways()).toEqual([['The sea', `/sea/${locale}/`], ['The sky', `/sky/${locale}/`]]);
  });

  test('CHAP-13 a dial at one stop does not move the dial of another', async () => {
    const { visit } = openGarden();
    const dialAt = async (id: 'pond' | 'hill') => {
      visit(id);
      return screen.findByRole('slider', { name: en.stops[id].toy.label });
    };
    slide(await dialAt('pond'), 1);
    expect(await dialAt('pond')).toHaveAttribute('aria-valuetext', en.stops.pond.toy.high);
    expect(await dialAt('hill')).toHaveAttribute('aria-valuetext', en.stops.hill.toy.low);
    slide(await dialAt('hill'), 0.5);
    expect(await dialAt('pond')).toHaveAttribute('aria-valuetext', en.stops.pond.toy.high);
    expect(await dialAt('hill')).toHaveAttribute('aria-valuetext', en.stops.hill.toy.middle);
  });

  test('CHAP-13 a press at one stop says nothing at another', async () => {
    const { visit, user } = openGarden();
    await user.click(screen.getByRole('button', { name: en.stops.gate.toy.label }));
    visit('shed');
    expect(await screen.findByRole('button', { name: en.stops.shed.toy.label })).toBeVisible();
    for (const id of ['gate', 'shed'] as const) expect(screen.queryByText(en.stops[id].toy.done)).not.toBeInTheDocument();
  });

  test('CHAP-13 a question that is opened at one stop leaves the questions of others as they are', async () => {
    const { user } = openGarden();
    const [gate, hill] = [screen.getByText('blacksmith'), screen.getByText(en.facts['hill-top'].back)];
    await user.click(screen.getByText(en.facts['gate-who'].front));
    expect(gate).toBeVisible();
    expect(hill).not.toBeVisible();
    await user.click(screen.getByText(en.facts['hill-top'].front));
    expect(gate).toBeVisible();
    expect(hill).toBeVisible();
  });
});

test('CHAP-14 the address names the place the page came to rest at, whichever way the visitor came', async () => {
  const { visit, scrollTo } = openGarden();
  for (const id of ['pond', 'shed', 'game', 'shed', 'gate'] as const) {
    visit(id);
    await waitFor(() => expect(window.location.hash).toBe(`#${id}`), { timeout: 2000 });
  }
  scrollTo(0);
  await waitFor(() => expect(window.location.hash).toBe(''), { timeout: 2000 });
});

describe('story.chapter: the home page', () => {
  const CHAPTERS = [
    { id: 'garden', levels: ['one', 'two'], cover: 'gate' },
    { id: 'orchard', levels: ['one'], cover: 'tree' },
  ] as const;
  const names = (locale: 'en' | 'cs') => IDS.map((id) => ({ id, name: TEXTS[locale].stops[id].name }));
  const site = (locale: 'en' | 'cs') => ({
    site: { name: 'Outside' },
    home: { title: 'A walk through everything that grows', intro: 'Mind the bees.', start: 'Go out', cover: 'A garden', credits: 'Drawn.', other: {} },
    chapters: { garden: { title: TEXTS[locale].title, question: 'What squeaks?' }, orchard: NEXT },
  });
  function openHome(locale: 'en' | 'cs' = 'en') {
    installBrowser();
    renderPage(<Home site="test-home" chapters={CHAPTERS} stops={{ garden: names(locale) }} load={load} />, locale, messagesOf(locale, site(locale)));
    return userEvent.setup();
  }
  const cards = () => screen.getAllByRole('listitem');
  beforeEach(() => window.localStorage.clear());

  test.each(LOCALES)('CHAP-28 a card leads to its chapter, and each name on it to its stop (%s)', (locale) => {
    openHome(locale);
    const ways = cards().map((card) => within(card).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]));
    expect(ways).toEqual([
      [[TEXTS[locale].title, `/${locale}/garden`], ...names(locale).map(({ id, name }) => [name, `/${locale}/garden#${id}`])],
      [[NEXT.title, `/${locale}/orchard`]],
    ]);
  });

  test('CHAP-28 the stars stand on the card of their chapter until the visitor clears them', async () => {
    createProgress('test-home', window.localStorage).record({ chapter: 'garden', level: 'two' }, 2);
    const user = openHome();
    expect(cards()[0]).toHaveTextContent('2 stars of 6');
    expect(cards()[1]).not.toHaveTextContent('star');
    await user.click(screen.getByRole('button', { name: enShared.home.clear }));
    await user.click(screen.getByRole('button', { name: enShared.home.clearNo }));
    expect(cards()[0]).toHaveTextContent('2 stars of 6');
    await user.click(screen.getByRole('button', { name: enShared.home.clear }));
    await user.click(screen.getByRole('button', { name: enShared.home.clearYes }));
    expect(cards()[0]).not.toHaveTextContent('star');
  });

  test('CHAP-28 texts that name the stops in another order than the story are wrong', () => {
    const { pond, ...others } = en.stops;
    const wrong = checkChapter(story, { en: { ...en, stops: { ...others, pond } }, cs });
    expect(wrong).toContain('en: the stops are in another order than in the story');
    expect(wrong).not.toContain('cs: the stops are in another order than in the story');
  });
});

describe('the look', () => {
  const folder = join(__dirname, '..', 'src', 'styles');
  const styles = readdirSync(folder).filter((name) => name !== 'index.css').map((name) => readFileSync(join(folder, name), 'utf8')).join('\n');
  const names = { garden: { title: 'The garden' }, orchard: { title: 'The orchard' }, meadow: { title: 'The meadow' } };
  const chapters = Object.keys(names).map((id) => ({ id }));
  const site = {
    site: { name: 'Garden site', description: 'Three walks outside.' },
    home: { credits: 'Drawn by the gardener.', other: { sea: { title: 'The sea', text: 'is wetter.' }, sky: { title: 'The sky', text: 'is higher.' } } },
    chapters: names,
  };

  /** The chapter in its frame, dressed. jsdom works out which rule wins, but not what is where. */
  function openDressed(address = '/en/garden') {
    const user = userEvent.setup();
    installBrowser();
    layOut();
    const style = document.createElement('style');
    style.textContent = styles;
    document.head.append(style);
    renderInFrame(<Garden next={NEXT} />, chapters, 'en', messagesOf('en', site, TEXTS.en), address);
    const header = screen.getAllByRole('banner')[0] as HTMLElement;
    const menu = within(header).getByRole('navigation', { name: enShared.site.chapters });
    return { user, header, menu, button: menu.querySelector('summary') as HTMLElement, isOpen: () => menu.querySelector('details')?.open };
  }
  afterEach(() => document.head.querySelectorAll('style').forEach((style) => style.remove()));

  test('CHAP-15 the header stays in sight, and leads home, to every chapter and to the other languages', async () => {
    const { user, header, menu, button } = openDressed();
    expect(getComputedStyle(header).position).toBe('fixed');
    const goesTo = (name: string | RegExp) => within(header).getByRole('link', { name }).getAttribute('href');
    expect(goesTo('Whyverse')).toBe('/#en');
    expect(goesTo(site.site.name)).toMatch(/^\/en\/?$/);
    expect(goesTo(/čeština/i)).toBe('/cs/garden');
    await user.click(button);
    expect(within(menu).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual(chapters.map(({ id }) => [names[id as keyof typeof names].title, `/en/${id}`]));
  });

  test('CHAP-18 the button says which chapter this is, and the menu marks it', async () => {
    const { user, menu, button, isOpen } = openDressed('/en/orchard');
    expect(button).toHaveTextContent(`${enShared.site.chapters}: 2${names.orchard.title}`);
    expect(isOpen()).toBe(false);
    await user.click(button);
    expect(isOpen()).toBe(true);
    const marked = within(menu).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');
    expect(marked.map((link) => link.textContent)).toEqual([names.orchard.title]);
  });

  test('CHAP-18 outside the chapters, the button is only called "Chapters", and nothing is marked', async () => {
    const { user, menu, button } = openDressed('/en');
    expect(button.textContent).toBe(enShared.site.chapters);
    await user.click(button);
    expect(menu.querySelector('[aria-current]')).toBeNull();
  });

  test('CHAP-18 Escape closes the menu and goes back to its button', async () => {
    const { user, menu, button, isOpen } = openDressed();
    await user.click(button);
    act(() => within(menu).getAllByRole('link')[1]?.focus());
    expect(isOpen()).toBe(true);
    await user.keyboard('{Escape}');
    expect(isOpen()).toBe(false);
    expect(button).toHaveFocus();
  });

  test.each([
    ['a press somewhere else', (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByText(en.intro))],
    ['the focus somewhere else', () => act(() => screen.getByRole('link', { name: LABELS.en.allChapters }).focus())],
    ['picking a chapter', (user: ReturnType<typeof userEvent.setup>) => {
      // jsdom has nowhere to go.
      document.addEventListener('click', (event) => event.preventDefault(), { once: true });
      return user.click(within(screen.getAllByRole('banner')[0] as HTMLElement).getByRole('link', { name: names.orchard.title }));
    }],
  ])('CHAP-18 %s closes the menu', async (_what, act_) => {
    const { user, button, isOpen } = openDressed();
    await user.click(button);
    expect(isOpen()).toBe(true);
    await act_(user);
    expect(isOpen()).toBe(false);
  });

  test('CHAP-19 every page ends with a footer that says what a visitor can rely on, and leads on', () => {
    openDressed();
    const footer = screen.getByRole('contentinfo');
    expect(screen.getByRole('main').compareDocumentPosition(footer)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    for (const words of [enShared.site.about, site.site.description, enShared.site.sources, enShared.home.privacy, site.home.credits]) expect(within(footer).getByText(words)).toBeVisible();
    const goesTo = (name: string) => within(footer).getByRole('link', { name }).getAttribute('href');
    for (const { id } of chapters) expect(goesTo(names[id as keyof typeof names].title)).toBe(`/en/${id}`);
    expect(goesTo(site.home.other.sea.title)).toBe('/sea/en/');
    expect(goesTo(site.home.other.sky.title)).toBe('/sky/en/');
    expect(goesTo('Whyverse')).toBe('/#en');
    expect(goesTo(enShared.site.family)).toBe('/#en');
    expect(goesTo('© 2026 MonkiLabs')).toBe('https://monkilabs.dev');
    // The place with this name is where the part that scrolls begins.
    expect(goesTo(enShared.site.top)).toBe('#top');
    expect(document.querySelector('.site-scroll')?.firstElementChild).toBe(document.getElementById('top'));
  });

  describe('CHAP-23 on a touch screen', () => {
    /** The rule for touch screens, which jsdom can't choose by itself, and a part that remembers how far it is scrolled. */
    function onTouchScreen() {
      const [, rule = ''] = /@media screen and \(hover: none\) and \(pointer: coarse\) \{([\s\S]*?)\n\}/.exec(styles) ?? [];
      expect(rule).toContain('.site-scroll');
      const style = document.createElement('style');
      style.textContent = rule;
      document.head.append(style);
      Element.prototype.scrollTo = function (this: Element, to?: ScrollToOptions | number) {
        this.scrollTop = (to as ScrollToOptions).top ?? 0;
        fireEvent.scroll(this);
      } as typeof Element.prototype.scrollTo;
    }
    afterEach(() => {
      Reflect.deleteProperty(Element.prototype, 'scrollTo');
      window.history.replaceState(null, '', '/');
      delete document.documentElement.dataset['started'];
    });
    const part = () => document.querySelector('.site-scroll') as HTMLElement;
    const frame = (address: string) => (
      <PathnameContext value={address}>
        {withTexts(<SiteFrame chapters={chapters}><p>{address}</p></SiteFrame>, 'en', messagesOf('en', site, TEXTS.en))}
      </PathnameContext>
    );

    test('the page stands still, and everything but the header is in the part that scrolls', () => {
      onTouchScreen();
      openDressed();
      expect(getComputedStyle(document.body).overflow).toBe('hidden');
      expect(getComputedStyle(part()).overflowY).toBe('auto');
      expect(part()).toContainElement(screen.getByRole('main'));
      expect(part()).toContainElement(screen.getByRole('contentinfo'));
      expect(part()).not.toContainElement(screen.getAllByRole('banner')[0] as HTMLElement);
    });

    test('a new page begins at its top, and going back leads to where the visitor was', () => {
      installBrowser();
      onTouchScreen();
      window.history.replaceState(null, '', '/en');
      const page = render(frame('/en'));
      act(() => part().scrollTo({ top: 1234 }));
      window.history.pushState(null, '', '/en/orchard');
      page.rerender(frame('/en/orchard'));
      expect(part().scrollTop).toBe(0);
      act(() => part().scrollTo({ top: 300 }));

      window.history.replaceState(null, '', '/en');
      fireEvent.popState(window);
      page.rerender(frame('/en'));
      expect(part().scrollTop).toBe(1234);
      // The same page once more, but by a link.
      window.history.pushState(null, '', '/en/orchard');
      page.rerender(frame('/en/orchard'));
      expect(part().scrollTop).toBe(0);
    });

    test('an address with a place in it leads there', () => {
      installBrowser();
      onTouchScreen();
      const seen: string[] = [];
      Element.prototype.scrollIntoView = function (this: Element) {
        seen.push(this.id);
      };
      window.history.replaceState(null, '', '/en');
      const page = render(frame('/en'));
      window.history.pushState(null, '', '/en/orchard#content');
      page.rerender(frame('/en/orchard'));
      expect(seen).toEqual(['content']);
    });

    test('whoever goes back at once, before anything has moved, still gets to where they were', () => {
      installBrowser();
      onTouchScreen();
      window.history.replaceState(null, '', '/en');
      const page = render(frame('/en'));
      act(() => part().scrollTo({ top: 900 }));
      // The browser tells about scrolling a little later than it scrolls, so nobody has heard of the new page's top yet.
      Element.prototype.scrollTo = function (this: Element, to?: ScrollToOptions | number) {
        this.scrollTop = (to as ScrollToOptions).top ?? 0;
      } as typeof Element.prototype.scrollTo;
      window.history.pushState(null, '', '/en/orchard');
      page.rerender(frame('/en/orchard'));
      window.history.replaceState(null, '', '/en');
      fireEvent.popState(window);
      page.rerender(frame('/en'));
      expect(part().scrollTop).toBe(900);
    });

    test('a page whose address names a place opens there, without gliding, unless the visitor has moved on', async () => {
      installBrowser();
      const seen: [string, unknown][] = [];
      Element.prototype.scrollIntoView = function (this: Element, how?: boolean | ScrollIntoViewOptions) {
        seen.push([this.id, how]);
      };
      const ready = jest.spyOn(document, 'readyState', 'get').mockReturnValue('interactive');
      for (const moves of [false, true]) {
        delete document.documentElement.dataset['started'];
        window.history.replaceState(null, '', '/en#content');
        const page = render(frame('/en'));
        expect(document.documentElement).not.toHaveAttribute('data-started');
        if (moves) fireEvent.touchMove(window);
        fireEvent.load(window);
        await waitFor(() => expect(document.documentElement).toHaveAttribute('data-started'));
        page.unmount();
      }
      expect(seen).toEqual([['content', { behavior: 'instant' }]]);
      // Nothing glides before that.
      expect(styles.match(/[^{}]*\{[^{}]*scroll-behavior: smooth/g)?.every((rule) => rule.includes('[data-started]'))).toBe(true);
      ready.mockRestore();
    });

    test('the page still eases to the start of a stop, follows the visitor and turns its pages', async () => {
      onTouchScreen();
      const { user } = openDressed();
      const top = () => part().scrollTop;
      const tops: Record<string, number> = { gate: 1000, pond: 3000, hill: 5000, shed: 7000, game: 9000 };
      jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        const y = this === part() ? 0 : (tops[this.closest('section[id]')?.id ?? ''] ?? 0) - top();
        return { x: 0, y, top: y, left: 0, width: 800, height: 1900, right: 800, bottom: y + 1900, toJSON: () => ({}) };
      });
      Object.defineProperty(part(), 'scrollHeight', { configurable: true, value: 12_000 });
      act(() => part().scrollTo({ top: 2000 }));
      fireEvent.touchStart(window, { touches: [{ identifier: 1 }] });
      fireEvent.touchMove(window, { touches: [{ identifier: 1 }] });
      act(() => part().scrollTo({ top: 2920 }));
      fireEvent.touchEnd(window, { touches: [] });
      await waitFor(() => expect(top()).toBe(3000), { timeout: 2000 });
      await expectAt('pond');
      act(() => part().scrollTo({ top: 100 }));
      await user.keyboard('{ArrowLeft}');
      expect(top()).toBe(0);
    });
  });

  test('CHAP-24 the names of the languages are part of the page, whatever the browser calls them', () => {
    // Safari writes this one with a capital letter, and the page is built with another browser's list.
    jest.spyOn(Intl.DisplayNames.prototype, 'of').mockReturnValue('Something Else');
    const { header } = openDressed();
    expect(within(header).getByRole('link', { name: 'CS čeština' })).toBeInTheDocument();
  });

  test('CHAP-25 the large name is a shape and no arrow is a letter, so no browser can set them in its own way', () => {
    openDressed();
    const name = document.querySelector('.foot-word');
    expect(name?.querySelector('text')).toBeNull();
    expect(name?.querySelector('path')).toHaveAttribute('d');
    expect(name).toHaveAttribute('aria-hidden', 'true');
    expect(document.body.textContent).not.toMatch(/[←-⇿]/u);
    expect(styles.match(/content: "[^"]*[←-⇿]/gu)).toBeNull();
  });

  test('CHAP-27 a name knows how much room its longest word and its lines need, and every part of the page changes its layout at the same width', () => {
    openGarden();
    const shape = (name: string) => {
      const { style } = screen.getByRole('heading', { level: 2, name });
      return { widest: Number(style.getPropertyValue('--widest')), lines: Number(style.getPropertyValue('--lines')) };
    };
    expect(shape('Windy hill').widest).toBeGreaterThan(shape('Old gate').widest);
    expect(shape('Old gate').lines).toBe(1);
    expect(Number(screen.getByRole('heading', { level: 1 }).style.getPropertyValue('--widest'))).toBeGreaterThan(1);
    // Where the words stand, which picture a phone shows, and where the camera looks: three places, one width.
    expect(styles).toContain(`@media (min-width: ${WIDE}px) {`);
    expect(styles).toContain(`@media (max-width: ${WIDE - 1}px) {`);
    expect(readFileSync(join(__dirname, '../../stage/src/StageView.tsx'), 'utf8')).toContain(`const WIDE = ${WIDE};`);
    // A larger word in a text doesn't push its line away from the others.
    expect(/^\.big \{[^}]*line-height: 0;/m.test(styles)).toBe(true);
  });

  test('CHAP-20 a page carries its title, its picture and its public addresses', () => {
    const card = cardOf({ site: 'garden', locale: 'cs', path: 'orchard/', title: 'Sad · Zahrada', description: 'Co roste v sadu?', picture: '/garden/stills/orchard/cover.webp' });
    expect(card.title).toBe('Sad · Zahrada · Whyverse');
    expect(card.description).toBe('Co roste v sadu?');
    expect(String(card.metadataBase)).toBe('https://whyverse.org/');
    expect(card.alternates).toEqual({ canonical: '/garden/cs/orchard/', languages: { en: '/garden/en/orchard/', cs: '/garden/cs/orchard/' } });
    expect(card.openGraph).toMatchObject({ siteName: 'Whyverse', title: 'Sad · Zahrada', url: '/garden/cs/orchard/', images: '/garden/stills/orchard/cover.webp', locale: 'cs' });
  });

  test('CHAP-16 a link is underlined, and amber is the colour of what can be pressed', () => {
    openDressed();
    for (const name of [en.facts['gate-who'].front, en.facts['gate-hinge'].front, LABELS.en.sources]) {
      const words = screen.getAllByText(name)[0] as HTMLElement;
      expect(words.closest('summary')).not.toBeNull();
      expect(getComputedStyle(words).textDecoration).toContain('underline');
    }
    for (const next of screen.getAllByRole('link', { name: /orchard/ })) expect(getComputedStyle(next).textDecoration).toContain('underline');
    // Which rules paint words in amber? Only those for links, buttons and what opens.
    const amber = [...styles.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, , rule]) => /(^|[;\s])color: var\(--amber\)/.test(rule ?? ''))
      .flatMap(([, selectors]) => (selectors ?? '').split(',').map((selector) => selector.trim()));
    expect(amber).not.toEqual([]);
    const pressable = 'a, button, summary, input, label';
    for (const selector of amber) {
      for (const element of document.querySelectorAll(selector.replace(/:(hover|active|focus-visible)/g, '').replace(/::[a-z-]+/g, ''))) {
        expect([selector, element.closest(pressable) !== null]).toEqual([selector, true]);
      }
    }
  });

  describe('CHAP-17 the page eases to the start of a section', () => {
    test.each([
      ['a start ahead on the way down', 200, 930, 1000],
      ['a start ahead on the way up', 1900, 1080, 1000],
      ['a start passed just now', 700, 1090, 1000],
      ['the nearer one of two', 0, 1160, 1200],
      ['none: too far before it', 200, 700, undefined],
      ['none: too far behind it', 200, 1850, undefined],
      ['none: the visitor is leaving this start', 3000, 3090, undefined],
      ['none: the visitor left this start before', 3040, 3120, undefined],
      ['none: the page did not move', 990, 990, undefined],
    ])('%s', (_case, from, to, expected) => {
      expect(settleAt([0, 1000, 1200, 3000], from, to, 150)).toBe(expected);
    });

    test('it goes on in the direction of the visitor, or back to what they passed, and never further than its reach', async () => {
      const place = fc.integer({ min: 0, max: 20_000 });
      await fc.assert(
        fc.property(fc.array(place, { minLength: 1, maxLength: 12 }), place, place, fc.integer({ min: 1, max: 400 }), (starts, from, to, reach) => {
          const start = settleAt(starts, from, to, reach);
          if (start === undefined) return;
          expect(starts).toContain(start);
          expect(Math.abs(start - to)).toBeLessThanOrEqual(reach);
          // Not where they came from, nor behind that.
          expect(Math.sign(start - from)).toBe(Math.sign(to - from));
        }),
        { numRuns: 1000 },
      );
    });

    const rest = () => act(() => new Promise<void>((done) => setTimeout(done, 400)));
    const wheel = (page: ReturnType<typeof layOut>, to: number) => {
      fireEvent.wheel(window, { deltaY: to - window.scrollY });
      page.scrollTo(to);
    };

    test('a wheel that stops near a stop, near the minigame or near the top', async () => {
      const page = openGarden();
      for (const [to, expected] of [[2900, 3000], [8950, 9000], [90, 0]] as const) {
        page.scrollTo(to === 90 ? 1500 : to - 800);
        wheel(page, to);
        await rest();
        expect([to, window.scrollY]).toEqual([to, expected]);
      }
    });

    test('a finger, but only once it is off the page', async () => {
      const page = openGarden();
      page.scrollTo(2000);
      const finger = { touches: [{ identifier: 1 }] };
      fireEvent.touchStart(window, finger);
      fireEvent.touchMove(window, finger);
      page.scrollTo(2920);
      await rest();
      expect(window.scrollY).toBe(2920);
      fireEvent.touchEnd(window, { touches: [] });
      await rest();
      expect(window.scrollY).toBe(3000);
    });

    test('not between two sections, and not back to one that the visitor leaves', async () => {
      const page = openGarden();
      for (const [from, to] of [[2000, 2500], [3000, 3080], [3080, 3140], [5000, 4910]] as const) {
        page.scrollTo(from);
        wheel(page, to);
        await rest();
        expect([from, window.scrollY]).toEqual([from, to]);
      }
    });

    test('not when something else moved the page, and not without motion', async () => {
      const page = openGarden();
      page.scrollTo(2920);
      await rest();
      expect(window.scrollY).toBe(2920);
      await page.user.click(screen.getByRole('button', { name: LABELS.en.pause }));
      page.scrollTo(2000);
      wheel(page, 2920);
      await rest();
      expect(window.scrollY).toBe(2920);
    });

    test('the browser itself snaps nowhere', () => expect(styles).not.toMatch(/scroll-snap/));
  });
});
