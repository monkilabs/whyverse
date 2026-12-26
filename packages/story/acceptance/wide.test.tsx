// The wide view of a picture. jsdom draws nothing, so the stage is a stand-in here that says what it was asked for.
import '@testing-library/jest-dom';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';
import type { StageProps } from '@stage';
import { installBrowser, messagesOf, renderPage } from '../src/testing';
import { checkChapter } from '../src/testing/chapter';
import { chapter } from '../src';
import { checkedOn } from '../src/define';
import csShared from '../src/texts/cs.json';
import enShared from '../src/texts/en.json';
import type { Story } from '../src/types';

let can3D = true;
jest.mock('@stage', () => ({
  files: { root: '' },
  Stage({ wide, covered, stop, onDrawn }: StageProps) {
    useEffect(() => onDrawn?.(can3D), [onDrawn]);
    return <output data-testid="stage">{`${stop}, ${wide ? 'wide' : 'near'}, ${covered ? 'covered' : 'in sight'}`}</output>;
  },
}));

const book = { title: 'The book of roads', url: 'https://books.example/roads' };
const { fact, piece } = checkedOn('2026-12-01');
const story: Story = {
  id: 'roads',
  gameFact: fact('real', book),
  stops: [
    { id: 'house', pieces: [piece('house-far', book, 'question', 'right', { wide: true }), piece('house-who', book, 'question', 'left'), piece('house-why', book, 'why', 'left')] },
    { id: 'mill', pieces: [piece('mill-why', book, 'why', 'left')] },
  ],
};
const en = {
  title: 'Roads', intro: 'Mind the mud.',
  stops: {
    house: { name: 'House', tagline: 'By the road', wide: { label: 'See the whole road', says: 'Nine carts fit on it.', near: 'The house', far: 'The town' } },
    mill: { name: 'Mill', tagline: 'By the water' },
  },
  facts: {
    'house-far': { front: 'How far is the town?', back: 'Nine carts.' }, 'house-who': { front: 'Who lives here?', back: 'A carter.' },
    'house-why': { title: 'Why here?', text: 'Because of the road.' }, 'mill-why': { title: 'Why there?', text: 'Because of the water.' }, real: 'Roads are old.',
  },
  game: { title: 'Drive', intro: 'Hold the reins.' },
};
const cs: typeof en = {
  title: 'Cesty', intro: 'Pozor na bláto.',
  stops: {
    house: { name: 'Dům', tagline: 'U cesty', wide: { label: 'Ukázat celou cestu', says: 'Vejde se na ni devět vozů.', near: 'Dům u cesty', far: 'Město' } },
    mill: { name: 'Mlýn', tagline: 'U vody' },
  },
  facts: {
    'house-far': { front: 'Jak daleko je město?', back: 'Devět vozů.' }, 'house-who': { front: 'Kdo tu bydlí?', back: 'Vozka.' },
    'house-why': { title: 'Proč tady?', text: 'Kvůli cestě.' }, 'mill-why': { title: 'Proč tam?', text: 'Kvůli vodě.' }, real: 'Cesty jsou staré.',
  },
  game: { title: 'Jízda', intro: 'Drž opratě.' },
};
const TEXTS = { en, cs };
const BACK = { en: enShared.chapter.back, cs: csShared.chapter.back };
const Road = chapter('test-site', story, () => new Promise<never>(() => undefined), () => null);

/** Puts the page where a test wants it, which jsdom can't: each stop is 2000 pixels high. */
function openRoad(locale: 'en' | 'cs' = 'en') {
  installBrowser();
  let scrolled = 0;
  jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const top = ({ house: 1000, mill: 3000, game: 5000 }[this.closest('section[id]')?.id ?? ''] ?? 0) - scrolled;
    return { x: 0, y: top, top, left: 0, width: 800, height: 1900, right: 800, bottom: top + 1900, toJSON: () => ({}) };
  });
  const scrollTo = (y: number) => {
    scrolled = y;
    Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
    fireEvent.scroll(window);
  };
  scrollTo(1500);
  renderPage(<Road />, locale, messagesOf(locale, {}, TEXTS[locale]));
  const { label, says, near, far } = TEXTS[locale].stops.house.wide;
  return { user: userEvent.setup(), scrollTo, says, near, far, button: () => screen.getByRole('button', { name: label }), back: () => screen.getByRole('button', { name: BACK[locale] }) };
}
const stage = () => screen.getByTestId('stage');
const settle = () => act(() => new Promise<void>((done) => setTimeout(done, 60)));

beforeEach(() => { can3D = true; });
afterEach(() => jest.restoreAllMocks());

test.each(['en', 'cs'] as const)('CHAP-29 the button in the answer shows the wide view, with names at both ends and a line that says what one sees (%s)', async (locale) => {
  const { user, button, back, says, near, far } = openRoad(locale);
  const question = screen.getByText(TEXTS[locale].facts['house-far'].front).closest('details')!;
  expect(question).toContainElement(button());
  expect(stage()).toHaveTextContent('house, near');
  expect(screen.queryByText(says)).not.toBeInTheDocument();
  await user.click(button());
  expect(stage()).toHaveTextContent('house, wide, in sight');
  for (const words of [says, near, far]) expect(screen.getByText(words)).toBeVisible();
  // A screen reader goes to the button and reads the line with it.
  expect(back()).toHaveFocus();
  expect(back()).toHaveAccessibleDescription(says);
});

test('CHAP-29 only the question that has a wide view gets the button', () => {
  openRoad();
  const other = screen.getByText(en.facts['house-who'].front).closest('details')!;
  expect(within(other).queryByRole('button')).not.toBeInTheDocument();
});

test.each(['its button', 'Escape'])('CHAP-29 after %s the words are back, and the focus is on the button in the answer', async (way) => {
  const { user, button, back } = openRoad();
  await user.click(button());
  await (way === 'Escape' ? user.keyboard('{Escape}') : user.click(back()));
  expect(stage()).toHaveTextContent('house, near');
  expect(button()).toHaveFocus();
  // And once more.
  await user.click(button());
  expect(stage()).toHaveTextContent('house, wide');
});

test('CHAP-29 it ends when the visitor scrolls on, but not when a finger only trembles', async () => {
  const { user, button, scrollTo } = openRoad();
  await user.click(button());
  scrollTo(1512);
  await settle();
  expect(stage()).toHaveTextContent('house, wide');
  scrollTo(1640);
  await waitFor(() => expect(stage()).toHaveTextContent('house, near'));
  // The visitor is on the way, so nothing pulls them back to the button.
  expect(button()).not.toHaveFocus();
});

test('CHAP-29 it stays when the phone is turned, though the page then has its stops elsewhere', async () => {
  const { user, button, scrollTo } = openRoad();
  await user.click(button());
  const before = innerWidth;
  try {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: before + 300 });
    // The page moves first, to where the mill is now. Then the browser tells about the new size, and the page goes back to the house.
    Element.prototype.scrollIntoView = function (this: Element) {
      expect(this).toBe(button());
      scrollTo(1700);
    };
    act(() => {
      scrollTo(3300);
      fireEvent(window, new Event('resize'));
    });
    await settle();
    expect(stage()).toHaveTextContent('house, wide');
    // From there on it counts again how far the visitor scrolls.
    scrollTo(1800);
    await waitFor(() => expect(stage()).toHaveTextContent('house, near'));
  } finally {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: before });
  }
});

test('CHAP-29 it ends when the visitor goes to another stop, and is still over when they come back', async () => {
  const { user, button, scrollTo } = openRoad();
  await user.click(button());
  scrollTo(3500);
  await waitFor(() => expect(stage()).toHaveTextContent('mill, near'));
  scrollTo(1500);
  await waitFor(() => expect(stage()).toHaveTextContent('house, near'));
});

test('CHAP-29 on a phone it shows its own picture, also when the next one is behind the words already', async () => {
  const before = innerWidth;
  try {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 800 });
    const { user, button, scrollTo } = openRoad();
    // The house's words have hidden its picture, and the mill is about to come in.
    scrollTo(2600);
    await waitFor(() => expect(stage()).toHaveTextContent('mill, near'));
    await user.click(button());
    expect(stage()).toHaveTextContent('house, wide, in sight');
  } finally {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: before });
  }
});

test('CHAP-29 where there is no 3D, there is no button for it', () => {
  can3D = false;
  openRoad();
  expect(screen.queryByRole('button', { name: en.stops.house.wide.label })).not.toBeInTheDocument();
});

test('CHAP-29 a wide view without its words is found by the check of the texts', () => {
  expect(checkChapter(story, TEXTS)).toEqual([]);
  const { far, ...rest } = en.stops.house.wide;
  const without = { ...en, stops: { ...en.stops, house: { ...en.stops.house, wide: rest } } };
  expect(far).toBeTruthy();
  expect(checkChapter(story, { en: without, cs })).toContain('en: stop house has no wide.far');
});
