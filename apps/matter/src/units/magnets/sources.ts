import { source } from '@story/define';

export const S = {
  basics: source('The Very Basics: How do magnets work?', 'https://theverybasics.org/m/magnets/'),
  degree: source('Physics Degree: How magnets work', 'https://physicsdegree.com/how-do-magnets-work/'),
  simply: source('Explain Simply: How do magnets work?', 'https://www.explainsimply.me/articles/how-do-magnets-work'),
  ember: source('Emberverse: How magnets work', 'https://emberverse.ai/stage0/how_magnets_work.html'),
  feynman: source('Feynmanpedia: How magnets really work', 'https://feynmanpedia.com/electromagnetism-explained/how-magnets-really-work/'),
} as const;
