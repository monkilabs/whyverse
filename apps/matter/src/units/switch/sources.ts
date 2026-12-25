import { source } from '@story/define';

export const S = {
  sim: source('My Simulator: How a transistor works', 'https://www.mysimulator.uk/content/articles/how-transistor-works.html'),
  yahoo: source('Popular science on Yahoo: What a transistor does', 'https://tech.yahoo.com/science/articles/transistor-does-110000303.html'),
  limits: source('Make Tech Easier: The limits of modern transistors', 'https://maketecheasier.com/physical-limits-of-modern-transistors/'),
  wiki: source('AI Solutions Wiki: Transistor', 'https://ai-solutions.wiki/history/transistor/'),
  orbis: source('The Orbis Encyclopedia: Transistor', 'https://learnorbis.com/encyclopedia/the-transistor'),
  semiconductorsDoping: source('OpenStax University Physics: Semiconductors and Doping', 'https://openstax.org/books/university-physics-volume-3/pages/9-6-semiconductors-and-doping'),
  ibmEuv: source('IBM: What is EUV lithography?', 'https://research.ibm.com/blog/what-is-euv-lithography'),
  pointContact: source('Wikipedia: Point-contact transistor', 'https://en.wikipedia.org/wiki/Point-contact_transistor'),
} as const;
