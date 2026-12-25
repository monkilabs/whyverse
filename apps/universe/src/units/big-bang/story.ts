import { checkedOn, source } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';

const S = {
  overview: source('NASA: The universe’s history', 'https://science.nasa.gov/universe/overview/'),
  hubble: source('NASA: Hubble and the Big Bang', 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/'),
  cosmos: source('NASA: The Big Bang and the evolution of the universe', 'https://science.nasa.gov/astrophysics/programs/physics-of-the-cosmos/big-bang-and-the-evolution-of-the-universe/'),
  baby: source('NASA: The universe’s baby picture', 'https://science.nasa.gov/universe/what-can-we-learn-from-the-universes-baby-picture/'),
  firstStars: source('NASA: What were the first stars like?', 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-were-the-first-stars-like/'),
  hebe: source('NASA: Webb details some of the first stars to form', 'https://science.nasa.gov/missions/webb/evidence-stacks-up-nasas-webb-details-some-of-first-stars-to-form/'),
  mom: source('NASA: Webb pushes the boundary closer to the Big Bang', 'https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/'),
  types: source('NASA: Star types', 'https://science.nasa.gov/universe/stars/types/'),
  runaway: source('NASA: Discovering a runaway universe', 'https://science.nasa.gov/mission/hubble/science/science-highlights/discovering-a-runaway-universe/'),
  ageUniverse: source('OpenStax Astronomy: The Age of the Universe', 'https://openstax.org/books/astronomy-2e/pages/29-1-the-age-of-the-universe'),
  beginningUniverse: source('OpenStax Astronomy: The Beginning of the Universe', 'https://openstax.org/books/astronomy-2e/pages/29-3-the-beginning-of-the-universe'),
  cosmicMicrowave: source('OpenStax Astronomy: The Cosmic Microwave Background', 'https://openstax.org/books/astronomy-2e/pages/29-4-the-cosmic-microwave-background'),
  modelUniverse: source('OpenStax Astronomy: A Model of the Universe', 'https://openstax.org/books/astronomy-2e/pages/29-2-a-model-of-the-universe'),
} as const;
const { fact, piece } = checkedOn('2026-12-23');
const { piece: on25 } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'big-bang',
  stops: [
    {
      id: 'bang', toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('bang-hot', S.hubble, 'shout', 'left'),
        on25('bang-why', S.ageUniverse, 'why', 'right'),
        piece('bang-age', S.overview, 'number', 'right'),
        piece('bang-where', S.hubble, 'question', 'right'),
      ],
      more: MORE.bang,
    },
    {
      id: 'soup', toy: { kind: 'dial', start: 0.15 },
      pieces: [
        piece('soup-second', S.hubble, 'shout', 'right'),
        on25('soup-why', S.beginningUniverse, 'why', 'left'),
        piece('soup-minutes', S.hubble, 'question', 'left'),
      ],
      more: MORE.soup,
    },
    {
      id: 'glow', toy: { kind: 'dial', start: 0.8 },
      pieces: [
        piece('glow-when', S.overview, 'shout', 'left'),
        on25('glow-why', S.cosmicMicrowave, 'why', 'right'),
        piece('glow-now', S.cosmos, 'question', 'right'),
        piece('glow-spots', S.baby, 'aside', 'right'),
      ],
      more: MORE.glow,
    },
    {
      id: 'dawn', toy: { kind: 'press', lasts: 60 },
      pieces: [
        piece('dawn-hebe', S.hebe, 'shout', 'right', { found: '2026-12-10', open: true }),
        piece('dawn-why', S.hebe, 'why', 'left'),
        piece('dawn-when', S.firstStars, 'question', 'left'),
      ],
      more: MORE.dawn,
    },
    {
      id: 'far', toy: { kind: 'dial', start: 0.9 },
      pieces: [
        piece('far-mom', S.mom, 'shout', 'left', { found: '2025-05-16' }),
        piece('far-why', S.mom, 'why', 'right'),
      ],
      more: MORE.far,
    },
    {
      id: 'end', toy: { kind: 'dial', start: 0.1 },
      pieces: [
        piece('end-stars', S.types, 'shout', 'right'),
        on25('end-why', S.modelUniverse, 'why', 'left'),
        piece('end-how', S.runaway, 'steps', 'left', { open: true }),
        piece('end-aside', S.runaway, 'aside', 'left'),
      ],
      more: MORE.end,
    },
  ],
  gameFact: fact('timeline-real', S.overview),
};
