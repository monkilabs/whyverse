import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { planetStop } from './src/PlanetData';
import { MORE } from './more';

const S = {
  sunFacts: source('NASA: Sun facts', 'https://science.nasa.gov/sun/facts'),
  ucar: source('UCAR Center for Science Education: The Sun', 'https://scied.ucar.edu/sun'),
  mercuryLithograph: source('NASA: Mercury', 'https://www.nasa.gov/wp-content/uploads/2009/12/mercury_lithograph.pdf'),
  factSheet: source('NASA: Planetary Fact Sheet', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html'),
  temperatures: source('NASA: Temperatures across our solar system', 'https://science.nasa.gov/solar-system/temperatures-across-our-solar-system'),
  artemis: source('NASA: Artemis II returns to Earth', 'https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/'),
  marsRover: source('NASA: Mars rover discovered a potential biosignature', 'https://www.nasa.gov/news-release/nasa-says-mars-rover-discovered-potential-biosignature-last-year/'),
  jupiterFacts: source('NASA: Jupiter facts', 'https://science.nasa.gov/jupiter/facts/'),
  moons: source('NASA Space Place: How many moons?', 'https://spaceplace.nasa.gov/how-many-moons/en/'),
  neptuneFacts: source('NASA: Neptune facts', 'https://science.nasa.gov/neptune/facts'),
  voyager: source('NASA: Voyager 1, one light-day from Earth', 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/'),
  visitor: source('arXiv: Paper on comet 3I/ATLAS', 'https://arxiv.org/abs/2607.15355'),
  spaceFlight: source('NASA: Basics of Space Flight', 'https://science.nasa.gov/learn/basics-of-space-flight/primer/'),
  massEnergy: source('OpenStax Astronomy: Mass, Energy, and the Theory of Relativity', 'https://openstax.org/books/astronomy-2e/pages/16-2-mass-energy-and-the-theory-of-relativity'),
  mercury: source('OpenStax Astronomy: Mercury', 'https://openstax.org/books/astronomy-2e/pages/9-5-mercury'),
  massiveAtmosphere: source('OpenStax Astronomy: The Massive Atmosphere of Venus', 'https://openstax.org/books/astronomy-2e/pages/10-3-the-massive-atmosphere-of-venus'),
  seasons: source('OpenStax Astronomy: The Seasons', 'https://openstax.org/books/astronomy-2e/pages/4-2-the-seasons'),
  waterLife: source('OpenStax Astronomy: Water and Life on Mars', 'https://openstax.org/books/astronomy-2e/pages/10-5-water-and-life-on-mars'),
  atmospheresGiant: source('OpenStax Astronomy: Atmospheres of the Giant Planets', 'https://openstax.org/books/astronomy-2e/pages/11-3-atmospheres-of-the-giant-planets'),
  planetaryRings: source('OpenStax Astronomy: Planetary Rings (and Enceladus)', 'https://openstax.org/books/astronomy-2e/pages/12-5-planetary-rings-and-enceladus'),
  gravitation: source('OpenStax Astronomy: Newton’s Universal Law of Gravitation', 'https://openstax.org/books/astronomy-2e/pages/3-3-newtons-universal-law-of-gravitation'),
  formation: source('OpenStax Astronomy: Formation of the Solar System', 'https://openstax.org/books/astronomy-2e/pages/14-3-formation-of-the-solar-system'),
  kepler: source('OpenStax Astronomy: Kepler’s third law, from which we worked it out', 'https://openstax.org/books/astronomy-2e/pages/3-1-the-laws-of-planetary-motion'),
  giantPlanets: source('OpenStax Astronomy: The Giant Planets', 'https://openstax.org/books/astronomy-2e/pages/11-2-the-giant-planets'),
} as const;
const { fact, piece } = checkedOn('2026-12-22');
const { piece: on25 } = checkedOn('2026-12-25');
const { piece: onPull } = checkedOn('2027-01-02');

export const STORY: Story = {
  id: 'solar-system',
  stops: [
    {
      id: 'sun', toy: { kind: 'press', lasts: 4 },
      pieces: [
        piece('sun-mass', S.sunFacts, 'shout', 'left'),
        piece('sun-light', S.ucar, 'question', 'left'),
        on25('sun-why', S.massEnergy, 'why', 'right'),
        piece('sun-heat', S.sunFacts, 'number', 'right'),
        piece('sun-age', S.sunFacts, 'arc', 'right'),
        piece('sun-corona', S.sunFacts, 'pin', 'right', { spot: [0.74, 0.96], open: true }),
      ],
      more: MORE.sun,
    },
    {
      id: 'mercury', toy: { kind: 'press', lasts: 4.3, again: true }, Extra: planetStop('mercury'),
      pieces: [
        piece('mercury-temperature', S.mercuryLithograph, 'shout', 'right'),
        on25('mercury-why', S.mercury, 'why', 'left'),
      ],
      more: MORE.mercury,
    },
    {
      id: 'venus', toy: { kind: 'press', lasts: 4.3, again: true }, Extra: planetStop('venus'),
      pieces: [
        piece('venus-heat', S.temperatures, 'warn', 'left'),
        on25('venus-why', S.massiveAtmosphere, 'why', 'right'),
        piece('venus-day', S.factSheet, 'question', 'right'),
      ],
      more: MORE.venus,
    },
    {
      id: 'earth', toy: { kind: 'press', lasts: 8.5 }, Extra: planetStop('earth'),
      pieces: [
        piece('earth-tilt', S.factSheet, 'plain', 'right'),
        piece('earth-moon', S.factSheet, 'question', 'right', { wide: true }),
        on25('earth-why', S.seasons, 'why', 'left'),
        piece('earth-artemis', S.artemis, 'shout', 'left', { found: '2026-04-06' }),
      ],
      more: MORE.earth,
    },
    {
      id: 'mars', toy: { kind: 'press', lasts: 5.8 }, Extra: planetStop('mars'),
      pieces: [
        piece('mars-gravity', S.factSheet, 'aside', 'left'),
        on25('mars-why', S.waterLife, 'why', 'right'),
        piece('mars-life', S.marsRover, 'shout', 'right', { open: true, found: '2025-09-10' }),
      ],
      more: MORE.mars,
    },
    {
      id: 'jupiter', toy: { kind: 'press', lasts: 9 }, Extra: planetStop('jupiter'),
      pieces: [
        piece('jupiter-size', S.jupiterFacts, 'number', 'right'),
        on25('jupiter-why', S.atmospheresGiant, 'why', 'left'),
      ],
      more: MORE.jupiter,
    },
    {
      id: 'saturn', toy: { kind: 'press', lasts: 5.1 }, Extra: planetStop('saturn'),
      pieces: [
        piece('saturn-density', S.factSheet, 'question', 'left'),
        on25('saturn-why', S.planetaryRings, 'why', 'right'),
        piece('saturn-moons', S.moons, 'number', 'right', { found: '2026-06-01' }),
      ],
      more: MORE.saturn,
    },
    {
      id: 'uranus', toy: { kind: 'press', lasts: 5.4 }, Extra: planetStop('uranus'),
      pieces: [
        piece('uranus-tilt', S.factSheet, 'shout', 'right'),
        piece('uranus-why', S.factSheet, 'why', 'left'),
        piece('uranus-year', S.factSheet, 'aside', 'left'),
      ],
      more: MORE.uranus,
    },
    {
      id: 'neptune', toy: { kind: 'press', lasts: 4.3, again: true }, Extra: planetStop('neptune'),
      pieces: [
        piece('neptune-wind', S.neptuneFacts, 'shout', 'left'),
        on25('neptune-why', S.giantPlanets, 'why', 'right'),
        piece('neptune-distance', S.neptuneFacts, 'number', 'right'),
        piece('neptune-year', S.neptuneFacts, 'question', 'right'),
      ],
      more: MORE.neptune,
    },
    {
      id: 'beyond', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('beyond-visitor', S.visitor, 'aside', 'right', { found: '2025-07-01' }),
        piece('beyond-why', S.visitor, 'why', 'left'),
        piece('beyond-voyager', S.voyager, 'shout', 'left', { found: '2026-11-18' }),
      ],
      more: MORE.beyond,
    },
    {
      id: 'pull', toy: { kind: 'press', lasts: 8.5 },
      pieces: [
        onPull('pull-lines', S.gravitation, 'shout', 'right'),
        onPull('pull-why', S.gravitation, 'why', 'left'),
        onPull('pull-fall', S.kepler, 'number', 'right'),
        onPull('pull-speed', S.formation, 'question', 'left'),
        onPull('pull-scale', S.factSheet, 'aside', 'right'),
      ],
      more: MORE.pull,
    },
  ],
  gameFact: fact('slingshot-real', S.spaceFlight),
};
