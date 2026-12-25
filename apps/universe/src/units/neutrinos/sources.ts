import { source } from '@story/define';

export const S = {
  doe: source('US Department of Energy: Neutrinos', 'https://www.energy.gov/science/doe-explainsneutrinos'),
  fermilab: source('Fermilab: Neutrinos, Majorana or Dirac?', 'https://www.fnal.gov/pub/today/archive/archive_2012/today12-09-21_NutshellReadMore.html'),
  nobel15: source('Nobel Prize in Physics 2015', 'https://www.nobelprize.org/prizes/physics/2015/popular-information/'),
  nobel26: source('Nobel Prize in Physics 2026', 'https://www.nobelprize.org/prizes/physics/2026/summary/'),
  kamiokande: source('EBSCO: The Kamiokande neutrino telescope', 'https://www.ebsco.com/research-starters/physics/kamiokande-neutrino-telescope-begins-operation/'),
  tribune: source('Physics Tribune: Neutrinos', 'https://physicstribune.com/nuclear-physics/neutrino/'),
  primer: source('Neutrino Times: A complete primer', 'https://neutrino-times.com/articles/neutrinos-complete-primer/'),
  wisconsin: source('University of Wisconsin: IceCube completed', 'https://news.wisc.edu/worlds-largest-neutrino-observatory-completed-at-south-pole/'),
  courier: source('CERN Courier: Nobel prize for IceCube', 'https://cerncourier.com/?p=117734'),
  osti: source('IceCube: An instrument for neutrino astronomy', 'https://www.osti.gov/servlets/purl/985941'),
  wiki: source('Wikipedia: IceCube Neutrino Observatory', 'https://en.wikipedia.org/wiki/IceCube_Neutrino_Observatory'),
  ngc: source('IceCube and NGC 1068, 2025', 'https://arxiv.org/html/2510.17523v1'),
  sn1987: source('Ehrlich: Neutrinos of the supernova SN 1987A', 'https://arxiv.org/pdf/2204.12017'),
  solarInterior: source('OpenStax Astronomy: The Solar Interior: Observations', 'https://openstax.org/books/astronomy-2e/pages/16-4-the-solar-interior-observations'),
  timeDilation: source('OpenStax University Physics: Time Dilation', 'https://openstax.org/books/university-physics-volume-3/pages/5-3-time-dilation'),
  supernovaObservations: source('OpenStax Astronomy: Supernova Observations', 'https://openstax.org/books/astronomy-2e/pages/23-3-supernova-observations'),
} as const;
