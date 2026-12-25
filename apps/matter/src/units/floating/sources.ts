import { source } from '@story/define';

export const S = {
  chem: source('ChemFYI: Superconductors', 'https://chemfyi.com/guide/superconductors/'),
  dense: source('Superfluids and superconductors in dense matter', 'https://arxiv.org/pdf/1811.12533'),
  naru: source('Naru: What is superconductivity?', 'https://naru.news/en/glossary/superconductivity/'),
  tribune: source('Physics Tribune: Superconductors', 'https://physicstribune.com/electricity/superconductors/'),
  ucf: source('University Physics: Superconductors', 'https://pressbooks.online.ucf.edu/osuniversityphysics2/chapter/superconductors/'),
  ebsco: source('EBSCO: Superconductors', 'https://www.ebsco.com/research-starters/physics/superconductors/'),
  room: source('Room-temperature superconductivity', 'https://arxiv.org/pdf/cond-mat/0606187'),
  resistivityResistance: source('OpenStax University Physics: Resistivity and Resistance', 'https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance'),
  doeSuper: source('US Department of Energy: Superconductivity', 'https://www.energy.gov/science/doe-explainssuperconductivity'),
  superconductivity: source('OpenStax University Physics: Superconductivity', 'https://openstax.org/books/university-physics-volume-3/pages/9-8-superconductivity'),
  nobel87: source('Nobel Prize 1987: Superconductivity in ceramics', 'https://www.nobelprize.org/prizes/physics/1987/press-release/'),
} as const;
