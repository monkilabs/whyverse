// Acceptance tests for universe.slingshot: the game on the page. The flight and the levels
// have theirs in slingshot.test.ts. They prove what SPEC.md promises, through the unit's
// public interface (../src and ../contract), and they outlive the code: write them from the
// spec, without reading src/. Each title starts with the ID of the requirement it proves.
import '@testing-library/jest-dom';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTranslator } from 'next-intl';
import { createProgress } from '@learning';
import type { Progress, Stars } from '@learning';
import { installBrowser, messagesOf, renderPage } from '@story/testing';
import cs from '../../solar-system/content/cs.json';
import en from '../../solar-system/content/en.json';
import { LEVELS, SlingshotGame, flyProbe } from '../src';
import type { Aim, Flight, SlingshotLevel, SlingshotLevelId } from '../contract';

// Finding an aim for a test may fly thousands of probes.
jest.setTimeout(120_000);

/** The game speaks through the texts of its chapter, the solar system. */
const CATALOGS = { en, cs };
type Locale = keyof typeof CATALOGS;

/** The text a visitor should read, from the chapter's texts. */
const text = (key: string, values: Record<string, string | number> = {}, locale: Locale = 'en') =>
  createTranslator({ locale, messages: CATALOGS[locale] })(key as never, values as never) as string;

function openGame({ moving = false, locale = 'en' as Locale, progress = createProgress('test', null) } = {}) {
  installBrowser({ reducedMotion: !moving });
  renderPage(<SlingshotGame progress={progress} moving={moving} />, locale, messagesOf(locale, {}, CATALOGS[locale]));
  return { progress, user: userEvent.setup() };
}

const button = (key: string, locale: Locale = 'en') =>
  screen.getByRole('button', { name: text(key, {}, locale) });
const slider = (key: 'angle' | 'power', locale: Locale = 'en') =>
  screen.getByRole('slider', { name: text(`slingshot.${key}`, {}, locale) });
const levelButtons = () => {
  const name = text('slingshot.levels');
  const list = screen.queryByRole('navigation', { name }) ?? screen.getByRole('group', { name });
  return within(list).getAllByRole('button');
};
const announced = () =>
  screen.getAllByRole('status').map(({ textContent }) => textContent).join(' ');

function openLevel(level: SlingshotLevel) {
  fireEvent.click(levelButtons()[LEVELS.indexOf(level)]!);
  fireEvent.click(button('slingshot.start'));
}

function setAim({ angle, power }: Aim) {
  fireEvent.change(slider('angle'), { target: { value: String(angle) } });
  fireEvent.change(slider('power'), { target: { value: String(power) } });
}

/** The first aim that ends this way, and the level it does so in. */
function findAim(
  fits: (flight: Flight) => boolean,
  levels: readonly SlingshotLevel[] = LEVELS,
  suits: (level: SlingshotLevel, aim: Aim) => boolean = () => true,
) {
  for (const level of levels) {
    for (let { min: power } = level.power; power <= level.power.max; power += 1) {
      for (let angle = 0; angle < 360; angle += 1) {
        const flight = flyProbe(level, { angle, power });
        if (fits(flight) && suits(level, { angle, power })) return { level, aim: { angle, power }, flight };
      }
    }
  }
  throw new Error('No aim in these levels ends the way this test needs.');
}

const moon = LEVELS[0];

const wonWith = (progress: Progress, level: SlingshotLevelId) =>
  progress.starsFor({ chapter: 'solar-system', level });

describe('universe.slingshot: the game', () => {
  it('SLING-9 offers the five levels in their order, and names the target on the map', () => {
    openGame();
    const titles = LEVELS.map(({ id }) => text(`slingshot.level.${id}.title`));
    expect(levelButtons()).toHaveLength(5);
    levelButtons().forEach((item, index) => expect(item).toHaveAccessibleName(new RegExp(titles[index]!)));

    for (const level of LEVELS) {
      openLevel(level);
      const target = text(`slingshot.bodies.${level.target.body}`);
      expect(screen.getByRole('img', { name: text('slingshot.map', { target }) })).toBeInTheDocument();
    }
  });

  it('SLING-10 while the visitor aims, the map draws the path of that aim', () => {
    openGame();
    openLevel(moon);
    const target = text('slingshot.bodies.moon');
    // It is an SVG. On a canvas, this would have to be seen by a browser test.
    const drawn = () => screen.getByRole('img', { name: text('slingshot.map', { target }) }).outerHTML;
    const { min, max } = moon.power;

    setAim({ angle: 40, power: max });
    const first = drawn();
    setAim({ angle: 80, power: max });
    expect(drawn()).not.toBe(first);
    setAim({ angle: 40, power: min });
    expect(drawn()).not.toBe(first);
    setAim({ angle: 40, power: max });
    expect(drawn()).toBe(first);
  });

  it.each<Locale>(['en', 'cs'])('SLING-11 each control says its name and its value (%s)', (locale) => {
    openGame({ locale });
    fireEvent.click(button('slingshot.start', locale));
    const { min, max } = moon.power;

    expect(slider('angle', locale)).toHaveAttribute('min', '0');
    expect(slider('angle', locale)).toHaveAttribute('max', '359');
    expect(slider('power', locale)).toHaveAttribute('min', String(min));
    expect(slider('power', locale)).toHaveAttribute('max', String(max));

    for (const angle of [1, 2, 45, 270]) {
      fireEvent.change(slider('angle', locale), { target: { value: String(angle) } });
      expect(slider('angle', locale)).toHaveValue(angle.toString());
      expect(slider('angle', locale)).toHaveAttribute(
        'aria-valuetext',
        text('slingshot.angleValue', { degrees: angle }, locale),
      );
    }
    for (const power of [min, max]) {
      fireEvent.change(slider('power', locale), { target: { value: String(power) } });
      expect(slider('power', locale)).toHaveAttribute(
        'aria-valuetext',
        text('slingshot.powerValue', { power, max }, locale),
      );
    }
    expect(button('slingshot.launch', locale)).toBeEnabled();
  });

  it('SLING-11 every control is reached with Tab, and Enter launches', async () => {
    const { user } = openGame();
    const tabTo = async (element: () => HTMLElement) => {
      for (let tabs = 0; document.activeElement !== element(); tabs += 1) {
        if (tabs > 30) throw new Error('Tab never gets there');
        await user.tab();
      }
    };
    await tabTo(() => button('slingshot.start'));
    await user.keyboard('{Enter}');
    await tabTo(() => slider('angle'));
    await tabTo(() => slider('power'));
    // jsdom doesn't move a slider with the arrow keys: the browser tests do that part.
    setAim(findAim(({ stars }) => stars === 3, [moon]).aim);
    await tabTo(() => button('slingshot.launch'));
    await user.keyboard('{Enter}');
    expect(announced()).toContain(text('slingshot.won'));
  });

  describe('the step buttons', () => {
    const step = (way: 'less' | 'more', control: 'angle' | 'power', locale: Locale = 'en') =>
      screen.getByRole('button', {
        name: text(`slingshot.${way}`, { control: text(`slingshot.${control}`, {}, locale) }, locale),
      });

    it.each<Locale>(['en', 'cs'])('SLING-15 change each control by one, and say so (%s)', (locale) => {
      openGame({ locale });
      fireEvent.click(button('slingshot.start', locale));
      const { min, max } = moon.power;
      const middle = Math.round((min + max) / 2);
      fireEvent.change(slider('angle', locale), { target: { value: '100' } });
      fireEvent.change(slider('power', locale), { target: { value: String(middle) } });

      fireEvent.click(step('more', 'angle', locale));
      expect(slider('angle', locale)).toHaveValue('101');
      fireEvent.click(step('less', 'angle', locale));
      fireEvent.click(step('less', 'angle', locale));
      expect(slider('angle', locale)).toHaveValue('99');
      expect(slider('angle', locale)).toHaveAttribute(
        'aria-valuetext',
        text('slingshot.angleValue', { degrees: 99 }, locale),
      );
      expect(slider('power', locale)).toHaveValue(String(middle));

      fireEvent.click(step('more', 'power', locale));
      expect(slider('power', locale)).toHaveValue(String(middle + 1));
      fireEvent.click(step('less', 'power', locale));
      fireEvent.click(step('less', 'power', locale));
      expect(slider('power', locale)).toHaveValue(String(middle - 1));
      expect(slider('power', locale)).toHaveAttribute(
        'aria-valuetext',
        text('slingshot.powerValue', { power: middle - 1, max }, locale),
      );
      expect(slider('angle', locale)).toHaveValue('99');
    });

    it('SLING-15 the direction goes on around the compass', () => {
      openGame();
      openLevel(moon);
      setAim({ angle: 359, power: moon.power.min });
      fireEvent.click(step('more', 'angle'));
      expect(slider('angle')).toHaveValue('0');
      fireEvent.click(step('less', 'angle'));
      expect(slider('angle')).toHaveValue('359');
    });

    it.each(LEVELS.map((level) => [level.id, level] as const))('SLING-15 the power stops at its ends (%s)', (_id, level) => {
      openGame();
      openLevel(level);
      const { min, max } = level.power;
      setAim({ angle: 10, power: max - 1 });
      for (let press = 0; press < 3; press += 1) fireEvent.click(step('more', 'power'));
      expect(slider('power')).toHaveValue(String(max));
      setAim({ angle: 10, power: min + 1 });
      for (let press = 0; press < 3; press += 1) fireEvent.click(step('less', 'power'));
      expect(slider('power')).toHaveValue(String(min));
    });

    it('SLING-15 the probe flies with the value they set', async () => {
      const { user, progress } = openGame();
      // One degree to the side misses, so the step alone decides.
      const { aim } = findAim(
        ({ stars }) => stars === 3,
        [moon],
        (level, { angle, power }) => angle > 0 && flyProbe(level, { angle: angle - 1, power }).stars === 0,
      );
      openLevel(moon);
      setAim({ angle: aim.angle - 1, power: aim.power });
      await user.click(step('more', 'angle'));
      await user.click(button('slingshot.launch'));
      expect(announced()).toContain(text('slingshot.won'));
      expect(wonWith(progress, 'moon')).toBe(3);
    });
  });

  it.each<Stars>([3, 2, 1])('SLING-5 SLING-2 an arrival worth %i stars shows and keeps them', (stars) => {
    const { progress } = openGame();
    const { level, aim } = findAim((flight) => flight.stars === stars);
    openLevel(level);
    setAim(aim);
    fireEvent.click(button('slingshot.launch'));
    expect(announced()).toContain(text('slingshot.won'));
    expect(announced()).toContain(text('slingshot.stars', { stars }));
    expect(wonWith(progress, level.id)).toBe(stars);
  });

  it('SLING-12 tells what the probe hit', () => {
    const { progress } = openGame();
    const { level, aim, flight } = findAim(({ end }) => end === 'crashed');
    openLevel(level);
    setAim(aim);
    fireEvent.click(button('slingshot.launch'));
    expect(announced()).toContain(text('slingshot.missed'));
    const hit = text(`slingshot.bodies.${flight.hit}`);
    expect(announced()).toContain(text('slingshot.miss.crashed', { body: hit }));
    expect(wonWith(progress, level.id)).toBe(0);
  });

  it.each(['lost', 'late'] as const)('SLING-12 tells that the probe is %s', (end) => {
    openGame();
    const { level, aim } = findAim((flight) => flight.end === end);
    openLevel(level);
    setAim(aim);
    fireEvent.click(button('slingshot.launch'));
    expect(announced()).toContain(text('slingshot.missed'));
    expect(announced()).toContain(text(`slingshot.miss.${end}`));
  });

  it('SLING-13 the last aim is still set when the visitor tries again', () => {
    openGame();
    // Two different misses, so that neither can be the aim the level began with.
    const misses = [45, 90, 135, 180, 225, 270]
      .map((angle) => ({ angle, power: moon.power.max }))
      .filter((aim) => flyProbe(moon, aim).stars === 0)
      .slice(0, 2);
    expect(misses).toHaveLength(2);
    openLevel(moon);
    for (const { angle, power } of misses) {
      setAim({ angle, power });
      fireEvent.click(button('slingshot.launch'));
      fireEvent.click(button('slingshot.retry'));
      expect(slider('angle')).toHaveValue(String(angle));
      expect(slider('power')).toHaveValue(String(power));
    }
  });

  describe('with motion or without', () => {
    afterEach(() => {
      jest.useRealTimers();
      jest.restoreAllMocks();
    });

    it('SLING-14 without motion the flight is over at once, and nothing is animated', () => {
      jest.useFakeTimers();
      openGame({ moving: false });
      openLevel(moon);
      setAim(findAim(({ stars }) => stars === 3, [moon]).aim);
      // The clock stands still: a flight that needs a frame or a timer never ends.
      fireEvent.click(button('slingshot.launch'));
      expect(announced()).toContain(text('slingshot.won'));
    });

    it('SLING-14 with motion the visitor watches the flight before its result', () => {
      jest.useFakeTimers();
      openGame({ moving: true });
      openLevel(moon);
      setAim(findAim(({ stars }) => stars === 3, [moon]).aim);
      fireEvent.click(button('slingshot.launch'));
      expect(announced()).not.toContain(text('slingshot.won'));
      act(() => void jest.advanceTimersByTime(100));
      expect(announced()).not.toContain(text('slingshot.won'));
      for (let seconds = 0; seconds < 120 && !announced().includes(text('slingshot.won')); seconds += 1) {
        act(() => void jest.advanceTimersByTime(1000));
      }
      expect(announced()).toContain(text('slingshot.won'));
    });
  });
});

test.each(LEVELS.map((level) => [level.id, level] as const))('SLING-16 every body on the map shows its picture and its name (%s)', (_id, level) => {
  openGame();
  openLevel(level);
  const map = screen.getByRole('img');
  const pictures = Array.from(map.querySelectorAll('image'), (picture) => picture.getAttribute('href') ?? '');
  const bodies = ['earth', ...level.bodies.map(({ id }) => id)];
  expect(pictures).toHaveLength(bodies.length);
  for (const id of bodies) {
    expect(map).toHaveTextContent(text(`slingshot.bodies.${id}`));
    expect(pictures.filter((address) => address.includes(id))).toHaveLength(1);
  }
  for (const address of pictures) expect(existsSync(join(__dirname, '../../../../public', address))).toBe(true);
});
