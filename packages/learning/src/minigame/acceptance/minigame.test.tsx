// Acceptance tests for learning.minigame. They prove what SPEC.md promises, through the
// unit's public interface (../src and ../contract), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID
// of the requirement it proves.
import '@testing-library/jest-dom';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createProgress } from '../../progress/src';
import type { Progress, Stars } from '../../progress/contract';
import { MinigameFrame } from '../src';
import type { MinigameLabels, MinigameLevel, PlayArea } from '../contract';

const CHAPTER = 'solar-system';

const near: MinigameLevel = {
  id: 'near', title: 'To the near one', goal: 'Reach the near one.', takeaway: 'It was near.',
};
const middle: MinigameLevel = {
  id: 'middle', title: 'Halfway', goal: 'Reach the middle one.', takeaway: 'It was not so near.',
};
const far: MinigameLevel = {
  id: 'far', title: 'The long way', goal: 'Reach the far one.', takeaway: 'It was far.',
};
const LEVELS = [near, middle, far] as const;

const labels: MinigameLabels = {
  start: 'Let us begin',
  levels: 'All the levels',
  next: 'Go on',
  retry: 'Have another go',
  again: 'Once more',
  won: 'That worked',
  missed: 'That did not work',
  finished: 'There is nothing left to win',
  stars: (stars) => `${stars} of 3 stars`,
};

const REASON = 'It went too far to the left.';

/** A minigame that ends when its buttons say so, and that remembers something of its own. */
function TestGame({ level, attempt, report }: PlayArea) {
  const [marks, setMarks] = useState(0);
  return (
    <section aria-label="Play area">
      <p>{`Playing ${level.id}, try ${attempt}, marks ${marks}`}</p>
      <button onClick={() => setMarks(marks + 1)}>Mark</button>
      {([1, 2, 3] as const).map((stars) => (
        <button key={stars} onClick={() => report({ outcome: 'won', stars })}>{`Win ${stars}`}</button>
      ))}
      <button onClick={() => report({ outcome: 'missed', reason: REASON })}>Miss</button>
    </section>
  );
}

function openGame(progress: Progress = createProgress('test', null)) {
  render(
    <MinigameFrame chapter={CHAPTER} levels={LEVELS} progress={progress} labels={labels}>
      {(area) => <TestGame {...area} />}
    </MinigameFrame>,
  );
  return { progress, user: userEvent.setup() };
}

const button = (name: string) => screen.getByRole('button', { name });
const queryButton = (name: string) => screen.queryByRole('button', { name });
const playArea = () => screen.queryByRole('region', { name: 'Play area' });

const levelList = () =>
  screen.queryByRole('navigation', { name: labels.levels }) ??
  screen.getByRole('group', { name: labels.levels });
const levelButtons = () => within(levelList()).getAllByRole('button');
const levelButton = (level: MinigameLevel) =>
  within(levelList()).getByRole('button', { name: new RegExp(level.title) });
const openLevels = () =>
  levelButtons().filter((item) => item.getAttribute('aria-current') === 'true');

/** Whether the frame shows this text somewhere else than in the list of levels. */
const showsOutsideList = (text: string) =>
  screen
    .queryAllByText(text, { exact: false })
    .some((element) => !levelList().contains(element));

const announced = () =>
  screen
    .getAllByRole('status')
    .map((status) => status.textContent)
    .join(' ');

function expectReady(level: MinigameLevel) {
  expect(openLevels()).toEqual([levelButton(level)]);
  expect(showsOutsideList(level.title)).toBe(true);
  expect(screen.getByText(level.goal)).toBeInTheDocument();
  expect(button(labels.start)).toBeInTheDocument();
  expect(playArea()).not.toBeInTheDocument();
}

describe('learning.minigame', () => {
  it('GAME-1 shows title, goal and a start button, and the play area only after a press', async () => {
    const { user } = openGame();
    expectReady(near);

    await user.click(button(labels.start));
    expect(playArea()).toBeInTheDocument();
    expect(playArea()).toHaveTextContent('Playing near, try 1');
  });

  it('GAME-2 shows the stars and what the level shows, and goes on to the next level', async () => {
    const { user } = openGame();
    await user.click(button(labels.start));
    expect(screen.queryByText(near.takeaway)).not.toBeInTheDocument();
    await user.click(button('Win 2'));

    expect(showsOutsideList(labels.won)).toBe(true);
    expect(showsOutsideList('2 of 3 stars')).toBe(true);
    expect(screen.getByText(near.takeaway)).toBeInTheDocument();

    await user.click(button(labels.next));
    expectReady(middle);
    expect(screen.queryByText(near.takeaway)).not.toBeInTheDocument();
    await user.click(button(labels.start));
    expect(playArea()).toHaveTextContent('Playing middle, try 1');
  });

  it('GAME-2 lets the visitor play a level again that they have won', async () => {
    const { user } = openGame();
    await user.click(button(labels.start));
    await user.click(button('Win 1'));
    await user.click(button(labels.again));
    expect(playArea()).toHaveTextContent('Playing near, try 2');
  });

  it('GAME-3 says why a try missed, and gives a fresh play area as often as asked', async () => {
    const { user } = openGame();
    await user.click(button(labels.start));

    for (let attempt = 1; attempt <= 6; attempt += 1) {
      expect(playArea()).toHaveTextContent(`Playing near, try ${attempt}, marks 0`);
      await user.click(button('Mark'));
      expect(playArea()).toHaveTextContent('marks 1');

      await user.click(button('Miss'));
      expect(showsOutsideList(labels.missed)).toBe(true);
      expect(screen.getByText(REASON, { exact: false })).toBeInTheDocument();
      expect(screen.queryByText(near.takeaway)).not.toBeInTheDocument();
      expect(queryButton(labels.next)).not.toBeInTheDocument();

      await user.click(button(labels.retry));
      expect(screen.queryByText(REASON, { exact: false })).not.toBeInTheDocument();
    }
  });

  it('GAME-3 lets a visitor win after a miss', async () => {
    const { user, progress } = openGame();
    await user.click(button(labels.start));
    await user.click(button('Miss'));
    await user.click(button(labels.retry));
    await user.click(button('Win 3'));
    expect(showsOutsideList(labels.won)).toBe(true);
    expect(showsOutsideList(labels.missed)).toBe(false);
    expect(progress.starsFor({ chapter: CHAPTER, level: 'near' })).toBe(3);
  });

  it('GAME-4 announces a win and puts the focus on the button that goes on', async () => {
    const { user } = openGame();
    await user.click(button(labels.start));
    expect(announced()).not.toContain(labels.won);
    await user.click(button('Win 2'));
    expect(announced()).toContain(labels.won);
    expect(announced()).toContain('2 of 3 stars');
    expect(button(labels.next)).toHaveFocus();
  });

  it('GAME-4 announces a miss with its reason and puts the focus on the button that tries again', async () => {
    const { user } = openGame();
    await user.click(button(labels.start));
    expect(announced()).not.toContain(labels.missed);
    await user.click(button('Miss'));
    expect(announced()).toContain(labels.missed);
    expect(announced()).toContain(REASON);
    expect(button(labels.retry)).toHaveFocus();
  });

  it('GAME-4 announces in an element that was there before, so that screen readers notice', async () => {
    const { user } = openGame();
    await user.click(button(labels.start));
    const before = screen.getAllByRole('status');
    await user.click(button('Miss'));
    const speaking = screen.getAllByRole('status').filter((s) => s.textContent?.includes(REASON));
    expect(speaking).toHaveLength(1);
    expect(before).toContain(speaking[0]);
  });

  it('GAME-4 can be played with the keyboard alone', async () => {
    const { user } = openGame();
    const press = async (name: string) => {
      for (let tabs = 0; document.activeElement !== button(name); tabs += 1) {
        if (tabs > 30) throw new Error(`Tab never reaches "${name}"`);
        await user.tab();
      }
      await user.keyboard('{Enter}');
    };
    await press(labels.start);
    await press('Miss');
    await user.keyboard('{Enter}');
    expect(playArea()).toHaveTextContent('Playing near, try 2');
    await press('Win 1');
    await user.keyboard('{Enter}');
    expectReady(middle);
  });

  it('GAME-5 lists the levels in order and marks the one that is open', () => {
    openGame();
    expect(levelButtons()).toHaveLength(3);
    LEVELS.forEach((level, index) => expect(levelButtons()[index]).toBe(levelButton(level)));
    expect(openLevels()).toEqual([levelButton(near)]);
  });

  it('GAME-5 opens any level before, during and after a try', async () => {
    const { user } = openGame();
    await user.click(levelButton(far));
    expectReady(far);

    await user.click(button(labels.start));
    expect(playArea()).toHaveTextContent('Playing far, try 1');
    await user.click(levelButton(middle));
    expectReady(middle);

    await user.click(button(labels.start));
    await user.click(button('Miss'));
    await user.click(levelButton(near));
    expectReady(near);
    expect(screen.queryByText(REASON, { exact: false })).not.toBeInTheDocument();
  });

  it('GAME-5 says how many stars each finished level has, also when that changes', async () => {
    const progress = createProgress('test', null);
    progress.record({ chapter: CHAPTER, level: 'middle' }, 3);
    progress.record({ chapter: 'another-chapter', level: 'far' }, 3);
    const { user } = openGame(progress);

    expect(levelButton(near)).not.toHaveAccessibleName(/stars/);
    expect(levelButton(middle)).toHaveAccessibleName(/3 of 3 stars/);
    expect(levelButton(far)).not.toHaveAccessibleName(/stars/);

    await user.click(button(labels.start));
    await user.click(button('Win 1'));
    expect(levelButton(near)).toHaveAccessibleName(/1 of 3 stars/);

    act(() => progress.clear());
    for (const item of levelButtons()) expect(item).not.toHaveAccessibleName(/stars/);
  });

  it('GAME-6 says that the game is finished after the last level, and offers no next one', async () => {
    const { user } = openGame();
    for (const level of [near, middle]) {
      expectReady(level);
      await user.click(button(labels.start));
      await user.click(button('Win 3'));
      expect(screen.queryByText(labels.finished, { exact: false })).not.toBeInTheDocument();
      await user.click(button(labels.next));
    }
    await user.click(button(labels.start));
    await user.click(button('Win 1'));

    expect(screen.getByText(labels.finished, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(far.takeaway)).toBeInTheDocument();
    expect(queryButton(labels.next)).not.toBeInTheDocument();
    expect(button(labels.again)).toHaveFocus();
  });

  it.each<[string, readonly string[], MinigameLevel]>([
    ['none is finished', [], near],
    ['the first is finished', ['near'], middle],
    ['the first is left', ['middle', 'far'], near],
    ['the middle one is left', ['near', 'far'], middle],
    ['all are finished', ['near', 'middle', 'far'], near],
  ])('GAME-7 has the right level ready when %s', (_case, finished, ready) => {
    const progress = createProgress('test', null);
    for (const level of finished) progress.record({ chapter: CHAPTER, level }, 1);
    openGame(progress);
    expectReady(ready);
  });

  it.each<Stars>([1, 2, 3])('GAME-8 records a level won with %s stars', async (stars) => {
    const { user, progress } = openGame();
    await user.click(button(labels.start));
    expect(progress.finishedLevels(CHAPTER)).toBe(0);
    await user.click(button(`Win ${stars}`));
    expect(progress.starsFor({ chapter: CHAPTER, level: 'near' })).toBe(stars);
    expect(progress.finishedLevels(CHAPTER)).toBe(1);
  });

  it('GAME-8 records nothing for a miss', async () => {
    const { user, progress } = openGame();
    await user.click(button(labels.start));
    await user.click(button('Miss'));
    expect(progress.finishedLevels(CHAPTER)).toBe(0);
  });
});
