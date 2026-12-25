import { source } from '@story/define';

export const S = {
  sim: source('My Simulator: How a transistor works', 'https://www.mysimulator.uk/content/articles/how-transistor-works.html'),
  yahoo: source('Popular science on Yahoo: What a transistor does', 'https://tech.yahoo.com/science/articles/transistor-does-110000303.html'),
  limits: source('Make Tech Easier: The limits of modern transistors', 'https://maketecheasier.com/physical-limits-of-modern-transistors/'),
  wiki: source('AI Solutions Wiki: Transistor', 'https://ai-solutions.wiki/history/transistor/'),
  orbis: source('The Orbis Encyclopedia: Transistor', 'https://learnorbis.com/encyclopedia/the-transistor'),
} as const;
