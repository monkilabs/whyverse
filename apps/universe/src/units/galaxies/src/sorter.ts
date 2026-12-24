import type { Answers, SorterJudge } from '../contract';

export const ANSWERS: Answers = { whirl: 'spiral', egg: 'elliptical', bar: 'barred', mess: 'irregular', edge: 'spiral' };

export const judge: SorterJudge = (level, settings) => {
  const answer = ANSWERS[level];
  if (!answer) throw new Error(`Galaxy sorter has no level called ${level}`);
  const said = settings['shape'];
  if (said === answer) return 'won';
  if (level === 'edge') return 'side';
  if (answer === 'elliptical') return 'noArms';
  if (answer === 'irregular') return said === 'elliptical' ? 'smooth' : 'noArms';
  return said === 'spiral' || said === 'barred' ? 'bar' : 'arms';
};
