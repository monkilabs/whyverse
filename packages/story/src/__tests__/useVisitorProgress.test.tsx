// Each page of a site asks for the visitor's progress by itself. What one page learned, the next has to know,
// also in a browser that keeps nothing.
import { act, renderHook } from '@testing-library/react';
import { useVisitorProgress } from '../useVisitorProgress';

const level = { chapter: 'garden', level: 'gate' };
const other = { chapter: 'garden', level: 'pond' };
const openPage = (site: string) => renderHook(() => useVisitorProgress(site));

const refuse = () => {
  throw new DOMException('The operation is insecure.', 'SecurityError');
};

afterEach(() => {
  jest.restoreAllMocks();
  window.localStorage.clear();
});

test('PROG-1 the next page has the stars of the one before, from the browser', () => {
  const chapter = openPage('kept');
  act(() => chapter.result.current.record(level, 3));
  chapter.unmount();
  expect(window.localStorage).toHaveLength(1);
  expect(openPage('kept').result.current.starsFor(level)).toBe(3);
});

test.each<[string, () => void]>([
  ['has its storage turned off', () => jest.spyOn(window, 'localStorage', 'get').mockImplementation(refuse)],
  ['is full', () => jest.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)],
])('PROG-3 the next page has the stars of the one before in a browser that %s', (name, prepare) => {
  prepare();
  const site = name.replaceAll(' ', '-');
  const chapter = openPage(site);
  act(() => chapter.result.current.record(level, 2));
  chapter.unmount();

  const home = openPage(site);
  expect(home.result.current.starsFor(level)).toBe(2);
  expect(openPage('another-site').result.current.starsFor(level)).toBe(0);
  act(() => home.result.current.clear());
  home.unmount();
  expect(openPage(site).result.current.starsFor(level)).toBe(0);
});

test('PROG-3 what a full browser refused joins it as soon as there is room again', () => {
  const full = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse);
  const page = openPage('room');
  act(() => page.result.current.record(level, 2));
  full.mockRestore();
  act(() => page.result.current.record(other, 1));
  expect(Object.values(window.localStorage).join()).toContain('"gate":2');
});
