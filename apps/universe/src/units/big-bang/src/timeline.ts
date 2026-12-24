import type { Answers, Moments, TimelineJudge } from '../contract';

/** 1 second, 3 minutes, 1 day, 1,000 years, 380,000 years, 50 and 200 million years, 1, 5, 9.3, 10 and 13.8 billion years. */
export const MOMENTS: Moments = ['soup', 'nuclei', 'fog', 'fog', 'clear', 'dark', 'stars', 'galaxies', 'galaxies', 'sun', 'today', 'today'];

export const ANSWERS: Answers = { nuclei: [1], clear: [4], stars: [6], home: [9] };

export const judge: TimelineJudge = (level, settings) => {
  const right = ANSWERS[level];
  if (!right) throw new Error(`Cosmic timeline has no level called ${level}`);
  const place = Number(settings['time']);
  if (right.includes(place)) return 'won';
  return place < Math.min(...right) ? 'early' : 'late';
};
