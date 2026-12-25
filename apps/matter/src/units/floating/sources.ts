import { source } from '@story/define';

export const S = {
  chem: source('ChemFYI: Superconductors', 'https://chemfyi.com/guide/superconductors/'),
  dense: source('Superfluids and superconductors in dense matter', 'https://arxiv.org/pdf/1811.12533'),
  naru: source('Naru: What is superconductivity?', 'https://naru.news/en/glossary/superconductivity/'),
  tribune: source('Physics Tribune: Superconductors', 'https://physicstribune.com/electricity/superconductors/'),
  ucf: source('University Physics: Superconductors', 'https://pressbooks.online.ucf.edu/osuniversityphysics2/chapter/superconductors/'),
  ebsco: source('EBSCO: Superconductors', 'https://www.ebsco.com/research-starters/physics/superconductors/'),
  room: source('Room-temperature superconductivity', 'https://arxiv.org/pdf/cond-mat/0606187'),
} as const;
