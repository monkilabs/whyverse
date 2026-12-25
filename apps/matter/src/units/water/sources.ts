import { source } from '@story/define';

export const S = {
  iapws: source('IAPWS: Questions about water and steam', 'https://iapws.org/faqs/faq1'),
  calc: source('Water Calculator: The three states of water', 'https://watercalculator.us/blog/water-science/three-states-of-water'),
  npr: source('NPR: The cool science of ice', 'https://www.npr.org/2011/02/11/133686012/Cracking-The-Cool-Science-Of-Ice'),
  weird: source('The Meaning of Water: Weird water facts', 'https://themeaningofwater.com/2016/02/25/weird-water-facts/'),
  guide: source('Study Guides: Water', 'https://studyguides.com/study-methods/overview/cmot4z4anczj401neqv14b0kk'),
  never: source('Neverfail: Water facts', 'https://www.neverfail.com.au/awesome-water-facts'),
  thermalExpansion: source('OpenStax University Physics: Thermal Expansion', 'https://openstax.org/books/university-physics-volume-2/pages/1-3-thermal-expansion'),
  phaseChanges: source('OpenStax University Physics: Phase Changes', 'https://openstax.org/books/university-physics-volume-2/pages/1-5-phase-changes'),
} as const;
