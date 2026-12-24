import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { planetStop } from './src/PlanetData';
import { MORE } from './more';

const S = {
  sunFacts: source('NASA: Sun facts', 'https://science.nasa.gov/sun/facts'),
  ucar: source('UCAR Center for Science Education: The Sun', 'https://scied.ucar.edu/sun'),
  mercuryLithograph: source('NASA: Mercury', 'https://www.nasa.gov/wp-content/uploads/2009/12/mercury_lithograph.pdf'),
  mercuryFacts: source('NASA: Mercury facts', 'https://science.nasa.gov/mercury/facts'),
  factSheet: source('NASA: Planetary Fact Sheet', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html'),
  temperatures: source('NASA: Temperatures across our solar system', 'https://science.nasa.gov/solar-system/temperatures-across-our-solar-system'),
  artemis: source('NASA: Artemis II returns to Earth', 'https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/'),
  marsRover: source('NASA: Mars rover discovered a potential biosignature', 'https://www.nasa.gov/news-release/nasa-says-mars-rover-discovered-potential-biosignature-last-year/'),
  jupiterFacts: source('NASA: Jupiter facts', 'https://science.nasa.gov/jupiter/facts/'),
  moons: source('NASA Space Place: How many moons?', 'https://spaceplace.nasa.gov/how-many-moons/en/'),
  hubble: source('ESA/Hubble: News of 2026', 'https://esahubble.org/news/archive/year/2026/'),
  neptuneFacts: source('NASA: Neptune facts', 'https://science.nasa.gov/neptune/facts'),
  voyager: source('NASA: Voyager 1, one light-day from Earth', 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/'),
  visitor: source('arXiv: Paper on comet 3I/ATLAS', 'https://arxiv.org/abs/2607.15355'),
  spaceFlight: source('NASA: Basics of Space Flight', 'https://science.nasa.gov/learn/basics-of-space-flight/primer/'),
} as const;
const { fact, piece } = checkedOn('2026-12-22');

export const STORY: Story = {
  id: 'solar-system',
  stops: [
    {
      id: 'sun', toy: { kind: 'press', lasts: 4 },
      pieces: [
        piece('sun-mass', S.sunFacts, 'shout', 'left'),
        piece('sun-light', S.ucar, 'question', 'left'),
        piece('sun-heat', S.sunFacts, 'number', 'right'),
        piece('sun-size', S.ucar, 'aside', 'right'),
        piece('sun-age', S.sunFacts, 'arc', 'right'),
        piece('sun-corona', S.sunFacts, 'pin', 'right', { spot: [0.74, 0.96], open: true }),
      ],
      more: MORE.sun,
    },
    {
      id: 'mercury', toy: { kind: 'press', lasts: 4.3, again: true }, Extra: planetStop('mercury'),
      pieces: [
        piece('mercury-temperature', S.mercuryLithograph, 'shout', 'right'),
        piece('mercury-day', S.factSheet, 'question', 'left'),
        piece('mercury-size', S.mercuryFacts, 'note', 'left'),
      ],
      more: MORE.mercury,
    },
    {
      id: 'venus', toy: { kind: 'press', lasts: 4.3, again: true }, Extra: planetStop('venus'),
      pieces: [
        piece('venus-heat', S.temperatures, 'warn', 'left'),
        piece('venus-day', S.factSheet, 'question', 'right'),
        piece('venus-spin', S.factSheet, 'aside', 'right'),
      ],
      more: MORE.venus,
    },
    {
      id: 'earth', toy: { kind: 'press', lasts: 8.5 }, Extra: planetStop('earth'),
      pieces: [
        piece('earth-artemis', S.artemis, 'shout', 'left', { found: '2026-04-06' }),
        piece('earth-moon', S.factSheet, 'question', 'right'),
        piece('earth-tilt', S.factSheet, 'plain', 'right'),
      ],
      more: MORE.earth,
    },
    {
      id: 'mars', toy: { kind: 'press', lasts: 5.8 }, Extra: planetStop('mars'),
      pieces: [
        piece('mars-gravity', S.factSheet, 'aside', 'left'),
        piece('mars-life', S.marsRover, 'shout', 'right', { open: true, found: '2025-09-10' }),
        piece('mars-day', S.factSheet, 'note', 'right'),
      ],
      more: MORE.mars,
    },
    {
      id: 'jupiter', toy: { kind: 'press', lasts: 9 }, Extra: planetStop('jupiter'),
      pieces: [
        piece('jupiter-spot', S.jupiterFacts, 'question', 'right'),
        piece('jupiter-size', S.jupiterFacts, 'number', 'left'),
        piece('jupiter-moons', S.moons, 'plain', 'left', { found: '2026-04-01' }),
        piece('jupiter-day', S.jupiterFacts, 'note', 'left'),
      ],
      more: MORE.jupiter,
    },
    {
      id: 'saturn', toy: { kind: 'press', lasts: 5.1 }, Extra: planetStop('saturn'),
      pieces: [
        piece('saturn-moons', S.moons, 'number', 'left', { found: '2026-06-01' }),
        piece('saturn-density', S.factSheet, 'question', 'right'),
        piece('saturn-wave', S.hubble, 'plain', 'right', { found: '2026-09-02' }),
        piece('saturn-rings', S.factSheet, 'note', 'right'),
      ],
      more: MORE.saturn,
    },
    {
      id: 'uranus', toy: { kind: 'press', lasts: 5.4 }, Extra: planetStop('uranus'),
      pieces: [
        piece('uranus-tilt', S.factSheet, 'shout', 'left'),
        piece('uranus-year', S.factSheet, 'aside', 'right'),
        piece('uranus-moons', S.moons, 'number', 'right'),
      ],
      more: MORE.uranus,
    },
    {
      id: 'neptune', toy: { kind: 'press', lasts: 4.3, again: true }, Extra: planetStop('neptune'),
      pieces: [
        piece('neptune-wind', S.neptuneFacts, 'shout', 'left'),
        piece('neptune-distance', S.neptuneFacts, 'number', 'right'),
        piece('neptune-year', S.neptuneFacts, 'question', 'right'),
      ],
      more: MORE.neptune,
    },
    {
      id: 'beyond', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('beyond-voyager', S.voyager, 'shout', 'left', { found: '2026-11-18' }),
        piece('beyond-visitor', S.visitor, 'aside', 'right', { found: '2025-07-01' }),
      ],
      more: MORE.beyond,
    },
  ],
  gameFact: fact('slingshot-real', S.spaceFlight),
};
